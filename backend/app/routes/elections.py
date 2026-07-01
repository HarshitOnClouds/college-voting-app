from flask import Blueprint, request, jsonify, g
from datetime import datetime
from app.extensions import db
from app.models import Election, Candidate, User
from app.middleware.auth_middleware import require_auth
from app.middleware.role_middleware import organizer_required

elections_bp = Blueprint('elections', __name__)

def format_iso(dt):
    if not dt:
        return None
    s = dt.isoformat()
    if not s.endswith('Z') and '+' not in s:
        s += 'Z'
    return s

def get_effective_status(e):
    if e.status in ('approved', 'active'):
        now = datetime.utcnow()
        if now < e.start_time:
            return 'approved'
        elif e.start_time <= now <= e.end_time:
            return 'active'
        else:
            return 'closed'
    return e.status

@elections_bp.route('/', methods=['GET'])
def get_elections():
    """List all active and approved elections for voters."""
    elections = Election.query.filter(Election.status.in_(['active', 'approved'])).all()
    
    result = []
    for e in elections:
        eff_status = get_effective_status(e)
        if eff_status != e.status:
            e.status = eff_status
            db.session.add(e)
        result.append({
            "id": e.id,
            "title": e.title,
            "description": e.description,
            "status": eff_status,
            "start_time": format_iso(e.start_time),
            "end_time": format_iso(e.end_time)
        })
    db.session.commit()
    return jsonify(result), 200

@elections_bp.route('/<int:election_id>', methods=['GET'])
def get_election(election_id):
    """Get election details including candidates."""
    election = Election.query.get(election_id)
    if not election:
        return jsonify({"error": "Election not found"}), 404
        
    eff_status = get_effective_status(election)
    if eff_status != election.status:
        election.status = eff_status
        db.session.commit()
        
    candidates = Candidate.query.filter_by(election_id=election.id).all()
    cands_list = [{
        "id": c.id,
        "name": c.name,
        "bio": c.bio,
        "manifesto": c.manifesto,
        "photo_url": c.photo_url
    } for c in candidates]
    
    return jsonify({
        "id": election.id,
        "title": election.title,
        "description": election.description,
        "status": eff_status,
        "start_time": format_iso(election.start_time),
        "end_time": format_iso(election.end_time),
        "candidates": cands_list
    }), 200

@elections_bp.route('/request', methods=['POST'])
@require_auth
def request_election():
    """Any authenticated student or organizer submits a new election request."""
    user = User.query.filter_by(clerk_id=g.clerk_id).first()
    if not user:
        return jsonify({"error": "User record not found"}), 404

    data = request.get_json()
    if not data or not data.get('title') or not data.get('start_time') or not data.get('end_time'):
        return jsonify({"error": "Missing required fields"}), 400
        
    try:
        start_time = datetime.fromisoformat(data['start_time'].replace('Z', '+00:00'))
        end_time = datetime.fromisoformat(data['end_time'].replace('Z', '+00:00'))
    except ValueError:
        return jsonify({"error": "Invalid date format"}), 400
        
    initial_status = 'approved' if user.role == 'admin' else 'pending'
        
    election = Election(
        title=data['title'],
        description=data.get('description'),
        organizer_id=user.id,
        status=initial_status,
        start_time=start_time,
        end_time=end_time
    )
    
    db.session.add(election)
    db.session.commit()
    
    candidates_data = data.get('candidates', [])
    for c_data in candidates_data:
        if c_data.get('name'):
            candidate = Candidate(
                election_id=election.id,
                name=c_data['name'],
                bio=c_data.get('bio'),
                manifesto=c_data.get('manifesto')
            )
            db.session.add(candidate)
            
    db.session.commit()
    
    return jsonify({"message": "Election requested successfully", "id": election.id}), 201
