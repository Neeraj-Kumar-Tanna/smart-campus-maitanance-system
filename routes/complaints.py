from flask import Blueprint, request, jsonify
from models import db, Complaint

complaints_bp = Blueprint('complaints', __name__)

import os
from werkzeug.utils import secure_filename

@complaints_bp.route('/', methods=['POST'])
def create_complaint():
    # Support both JSON and multipart form data
    if request.is_json:
        data = request.get_json()
    else:
        data = request.form

    if not data:
        return jsonify({'error': 'Invalid input'}), 400
        
    user_id = data.get('user_id') # In a real app, extract from session/JWT
    type = data.get('type')
    category = data.get('category')
    location_block = data.get('location_block')
    room_number = data.get('room_number')
    description = data.get('description')
    
    media_path = None
    if 'photo' in request.files:
        photo = request.files['photo']
        if photo.filename != '':
            filename = secure_filename(photo.filename)
            upload_folder = os.path.join('static', 'uploads')
            os.makedirs(upload_folder, exist_ok=True)
            file_path = os.path.join(upload_folder, filename)
            photo.save(file_path)
            media_path = f'/static/uploads/{filename}'
    
    complaint = Complaint(
        user_id=user_id,
        type=type,
        category=category,
        location_block=location_block,
        room_number=room_number,
        description=description,
        media_path=media_path
    )
    
    db.session.add(complaint)
    db.session.commit()
    
    return jsonify({'message': 'Complaint submitted successfully', 'id': complaint.id}), 201

@complaints_bp.route('/my/<int:user_id>', methods=['GET'])
def get_my_complaints(user_id):
    # In a real app, verify that the logged in user is requesting their own complaints
    complaints = Complaint.query.filter_by(user_id=user_id).all()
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
            'created_at': c.created_at.isoformat(),
            'assignment': True if len(c.assignments) > 0 else False
        })
    return jsonify({'complaints': result}), 200

@complaints_bp.route('/<int:id>/verify', methods=['PUT'])
def verify_resolution(id):
    complaint = Complaint.query.get_or_404(id)
    if complaint.status != 'resolved':
        return jsonify({'error': 'Only resolved complaints can be verified'}), 400
        
    complaint.status = 'verified'
    db.session.commit()
    return jsonify({'message': 'Complaint verified successfully'}), 200
