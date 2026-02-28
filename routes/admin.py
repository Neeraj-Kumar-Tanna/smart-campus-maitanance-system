from flask import Blueprint, request, jsonify
from models import db, Complaint, Assignment, User

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/complaints', methods=['GET'])
def get_complaints():
    admin_id = request.args.get('admin_id')
    admin_role = request.args.get('admin_role') # 'admin_college' or 'admin_hostel'
    
    # Filter complaints based on admin scope
    if admin_role == 'admin_college':
        complaints = Complaint.query.filter_by(type='college').all()
    elif admin_role == 'admin_hostel':
        complaints = Complaint.query.filter_by(type='hostel').all()
    else:
        return jsonify({'error': 'Unauthorized role'}), 403
        
    result = []
    for c in complaints:
        result.append({
            'id': c.id,
            'type': c.type,
            'category': c.category,
            'location_block': c.location_block,
            'room_number': c.room_number,
            'description': c.description,
            'media_path': c.media_path,
            'status': c.status,
            'created_at': c.created_at.isoformat()
        })
    return jsonify({'complaints': result}), 200

@admin_bp.route('/workers', methods=['GET'])
def get_workers():
    workers = User.query.filter_by(role='worker').all()
    result = [{'id': w.id, 'username': w.username, 'full_name': w.full_name, 'department': w.department_or_block} for w in workers]
    return jsonify({'workers': result}), 200

@admin_bp.route('/complaints/<int:id>/assign', methods=['POST'])
def assign_complaint(id):
    data = request.get_json()
    worker_id = data.get('worker_id')
    admin_id = data.get('admin_id')
    
    complaint = Complaint.query.get_or_404(id)
    
    if complaint.status == 'verified' or complaint.status == 'resolved':
        return jsonify({'error': 'Cannot assign a resolved complaint'}), 400
        
    assignment = Assignment(
        complaint_id=id,
        worker_id=worker_id,
        assigned_by=admin_id
    )
    
    complaint.status = 'assigned'
    db.session.add(assignment)
    db.session.commit()
    
    return jsonify({'message': 'Worker assigned successfully'}), 200
