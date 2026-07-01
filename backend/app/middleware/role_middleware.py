from functools import wraps
from flask import jsonify, g
from app.models import User

def require_role(*roles):
    """
    Decorator to ensure the authenticated user has one of the specified roles.
    Must be used AFTER @require_auth.
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not hasattr(g, 'clerk_id'):
                return jsonify({"error": "Unauthorized"}), 401
                
            user = User.query.filter_by(clerk_id=g.clerk_id).first()
            if not user:
                return jsonify({"error": "User not found in database"}), 404
                
            if user.role not in roles:
                return jsonify({"error": f"Forbidden: Requires one of {roles}"}), 403
                
            # Optionally attach the db user object to g for convenience in the route
            g.current_user = user
                
            return f(*args, **kwargs)
        return decorated_function
    return decorator

# Convenience decorators
def admin_required(f):
    return require_role('admin')(f)

def organizer_required(f):
    return require_role('organizer', 'admin')(f)
