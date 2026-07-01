from flask import Blueprint, jsonify
from app.models import Election, Candidate
from app.middleware.auth_middleware import require_auth
from datetime import datetime

results_bp = Blueprint('results', __name__)

@results_bp.route('/<int:election_id>', methods=['GET'])
def get_results(election_id):
    election = Election.query.get_or_404(election_id)
    
    # Check if election is closed or past its end time
    now = datetime.utcnow()
    if election.status != 'closed' and now < election.end_time:
        return jsonify({"error": "Results are not available until the election is closed"}), 403
        
    candidates = Candidate.query.filter_by(election_id=election_id).all()
    results_list = [{
        "id": c.id,
        "name": c.name,
        "vote_count": c.vote_count
    } for c in candidates]
    
    return jsonify({
        "election_id": election.id,
        "title": election.title,
        "results": results_list
    }), 200
