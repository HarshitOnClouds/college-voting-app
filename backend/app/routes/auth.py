from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import User
from app.middleware.auth_middleware import require_auth

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/sync', methods=['POST'])
@require_auth
def sync_user():
    """
    Called by the frontend after a successful Clerk sign in/up.
    Syncs the Clerk user data to our local database.
    """
    data = request.get_json()
    
    if not data or not data.get('clerk_id') or not data.get('email'):
        return jsonify({"error": "Missing required user data"}), 400
        
    clerk_id = data.get('clerk_id')
    email = data.get('email')
    name = data.get('name', 'Unknown User')
    
    # Check if user already exists
    user = User.query.filter_by(clerk_id=clerk_id).first()
    
    if user:
        # Update existing user if needed (e.g., name changed)
        user.name = name
        user.email = email
    else:
        # Automatically make the first registered user an administrator
        is_first_user = (User.query.count() == 0)
        assigned_role = 'admin' if is_first_user else 'student'
        
        # Create new user
        user = User(
            clerk_id=clerk_id,
            email=email,
            name=name,
            role=assigned_role
        )
        db.session.add(user)
        
    try:
        db.session.commit()
        return jsonify({
            "message": "User synced successfully",
            "user": {
                "id": user.id,
                "clerk_id": user.clerk_id,
                "email": user.email,
                "role": user.role,
                "name": user.name
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Database error: {str(e)}"}), 500
