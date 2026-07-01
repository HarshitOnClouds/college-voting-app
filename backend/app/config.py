import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key'
    db_url = os.environ.get('DATABASE_URL', '')
    if db_url.startswith('mysql://'):
        db_url = db_url.replace('mysql://', 'mysql+pymysql://', 1)
    SQLALCHEMY_DATABASE_URI = db_url
    
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # SQLAlchemy options for MySQL connection pool
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_recycle": 280,
        "pool_pre_ping": True,
        "pool_size": 5,
        "max_overflow": 10,
    }
    
    CLERK_SECRET_KEY = os.environ.get('CLERK_SECRET_KEY')
    CLERK_ISSUER = os.environ.get('CLERK_ISSUER')
