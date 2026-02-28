from flask import Blueprint, request, jsonify
from models import db, Assignment, Complaint

worker_bp = Blueprint('worker', __name__)

@worker_bp.route('/assignments/<int:worker_id>', methods=['GET'])
def get_assignments(worker_id):
    assignments = Assignment.query.filter_by(worker_id=worker_id).all()
    result = []
    for a in assignments:
        c = a.complaint
        result.append({
            'assignment_id': a.id,
            'complaint_id': c.id,
            'category': c.category,
            'location': f"{c.location_block} - {c.room_number}",
            'description': c.description,
            'media_path': c.media_path,
            'status': c.status,
            'assigned_at': a.assigned_at.isoformat()
        })
    return jsonify({'assignments': result}), 200

@worker_bp.route('/assignments/<int:assignment_id>/status', methods=['PUT'])
def update_status(assignment_id):
    data = request.get_json()
    new_status = data.get('status') # 'in_progress', 'resolved'
    notes = data.get('notes', '')
    
    assignment = Assignment.query.get_or_404(assignment_id)
    complaint = assignment.complaint
    
    if new_status in ['in_progress', 'resolved']:
        complaint.status = new_status
        assignment.worker_notes = notes
        db.session.commit()
        return jsonify({'message': f'Status updated to {new_status}'}), 200
        
    return jsonify({'error': 'Invalid status'}), 400
