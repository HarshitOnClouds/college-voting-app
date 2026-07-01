from flask import Blueprint, request, jsonify, g
from sqlalchemy.exc import IntegrityError
from sqlalchemy import update
from app.extensions import db
from app.models import Vote, Candidate, Election, User
from app.middleware.auth_middleware import require_auth
from datetime import datetime

votes_bp = Blueprint('votes', __name__)

@votes_bp.route('/cast', methods=['POST'])
@require_auth
def cast_vote():
    data = request.get_json()
    if not data or not data.get('election_id') or not data.get('candidate_id'):
        return jsonify({"error": "Missing election_id or candidate_id"}), 400
        
    election_id = data['election_id']
    candidate_id = data['candidate_id']
    
    # 1. Fetch current user
    user = User.query.filter_by(clerk_id=g.clerk_id).first()
    if not user:
        return jsonify({"error": "User not found"}), 404

    # Verify student email requirement
    email_lower = (user.email or '').strip().lower()
    if not (email_lower.endswith('.ac.in') or email_lower.endswith('.edu')):
        return jsonify({"error": "pls login with student email id, you cant vote right now"}), 403
        
    # 2. Verify election window and status
    election = Election.query.get(election_id)
    if not election:
        return jsonify({"error": "Election not found"}), 404

    now = datetime.utcnow()
    if now < election.start_time:
        return jsonify({"error": "Election voting window has not started yet."}), 400
    if now > election.end_time:
        return jsonify({"error": "Election voting window has already closed."}), 400
    if election.status not in ('approved', 'active'):
        return jsonify({"error": "Election has not been approved for voting."}), 400
        
    # 3. Verify candidate belongs to election
    candidate = Candidate.query.filter_by(id=candidate_id, election_id=election_id).first()
    if not candidate:
        return jsonify({"error": "Candidate not found in this election"}), 400
        
    # 4. Cast vote
    vote = Vote(election_id=election_id, voter_id=user.id, candidate_id=candidate_id)
    db.session.add(vote)
    
    try:
        db.session.flush() # Try to insert and catch IntegrityError for double voting
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "You have already voted in this election"}), 409
        
    # 5. Atomically increment candidate vote count
    stmt = update(Candidate).where(Candidate.id == candidate_id).values(vote_count=Candidate.vote_count + 1)
    db.session.execute(stmt)
    
    db.session.commit()
    
    return jsonify({"message": "Vote cast successfully"}), 200
