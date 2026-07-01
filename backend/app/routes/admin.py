from flask import Blueprint, jsonify, request
from app.extensions import db
from app.models import Election, User
from app.middleware.auth_middleware import require_auth
from app.middleware.role_middleware import admin_required

admin_bp = Blueprint('admin', __name__)

def format_iso(dt):
    if not dt:
        return None
    s = dt.isoformat()
    if not s.endswith('Z') and '+' not in s:
        s += 'Z'
    return s

@admin_bp.route('/elections', methods=['GET'])
@require_auth
@admin_required
def get_all_elections():
    elections = Election.query.order_by(Election.created_at.desc()).all()
    result = []
    for e in elections:
        cands = [{
            "id": c.id,
            "name": c.name,
            "bio": c.bio,
            "manifesto": c.manifesto,
            "photo_url": c.photo_url,
            "vote_count": c.vote_count
        } for c in e.candidates]
        
        organizer_info = {
            "id": e.organizer.id,
            "name": e.organizer.name,
            "email": e.organizer.email
        } if e.organizer else None

        result.append({
            "id": e.id,
            "title": e.title,
            "description": e.description,
            "status": e.status,
            "rejection_reason": e.rejection_reason,
            "start_time": format_iso(e.start_time),
            "end_time": format_iso(e.end_time),
            "organizer": organizer_info,
            "candidates": cands
        })
    return jsonify(result), 200

@admin_bp.route('/elections/<int:election_id>/approve', methods=['POST'])
@require_auth
@admin_required
def approve_election(election_id):
    election = Election.query.get_or_404(election_id)
    if election.status != 'pending':
        return jsonify({"error": "Only pending elections can be approved"}), 400
        
    election.status = 'approved'
    db.session.commit()
    return jsonify({"message": "Election approved"}), 200

@admin_bp.route('/elections/<int:election_id>/reject', methods=['POST'])
@require_auth
@admin_required
def reject_election(election_id):
    data = request.get_json() or {}
    reason = data.get('reason', '')
    
    election = Election.query.get_or_404(election_id)
    if election.status != 'pending':
        return jsonify({"error": "Only pending elections can be rejected"}), 400
        
    election.status = 'rejected'
    election.rejection_reason = reason
    db.session.commit()
    return jsonify({"message": "Election rejected"}), 200

@admin_bp.route('/users', methods=['GET'])
@require_auth
@admin_required
def get_users():
    users = User.query.all()
    return jsonify([{
        "id": u.id,
        "name": u.name,
        "email": u.email,
        "role": u.role,
        "is_active": u.is_active
    } for u in users]), 200

@admin_bp.route('/users/<int:user_id>/role', methods=['PATCH'])
@require_auth
@admin_required
def update_user_role(user_id):
    data = request.get_json()
    new_role = data.get('role')
    if new_role not in ['student', 'organizer', 'admin']:
        return jsonify({"error": "Invalid role"}), 400
        
    user = User.query.get_or_404(user_id)
    user.role = new_role
    db.session.commit()
    return jsonify({"message": "User role updated successfully"}), 200
