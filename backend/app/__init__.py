from flask import Flask
from app.config import Config
from app.extensions import db, migrate, cors, limiter
from apscheduler.schedulers.background import BackgroundScheduler

scheduler = BackgroundScheduler()

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Import models so they are registered with SQLAlchemy
    from app import models

    # Initialize Flask extensions
    db.init_app(app)
    migrate.init_app(app, db)
    
    # Configure CORS for frontend
    cors.init_app(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)
    
    limiter.init_app(app)

    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.elections import elections_bp
    from app.routes.votes import votes_bp
    from app.routes.admin import admin_bp
    from app.routes.results import results_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(elections_bp, url_prefix='/api/elections')
    app.register_blueprint(votes_bp, url_prefix='/api/votes')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(results_bp, url_prefix='/api/results')

    # Health check endpoint
    @app.route('/api/health')
    def health():
        return {'status': 'ok'}, 200

    def election_lifecycle_job():
        with app.app_context():
            from app.models import Election
            from datetime import datetime
            now = datetime.utcnow()
            
            # Approved -> Active
            elections_to_start = Election.query.filter(
                Election.status == 'approved',
                Election.start_time <= now
            ).all()
            for e in elections_to_start:
                e.status = 'active'
                
            # Active -> Closed
            elections_to_close = Election.query.filter(
                Election.status == 'active',
                Election.end_time <= now
            ).all()
            for e in elections_to_close:
                e.status = 'closed'
                
            if elections_to_start or elections_to_close:
                db.session.commit()

    # Start the APScheduler if not running
    if not scheduler.running:
        scheduler.add_job(
            func=election_lifecycle_job,
            trigger='interval',
            minutes=1,
            id='election_lifecycle',
            replace_existing=True
        )
        scheduler.start()

    return app
