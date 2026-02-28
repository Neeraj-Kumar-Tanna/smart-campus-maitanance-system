from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, User

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Invalid data input'}), 400
        
    username = data.get('username')
    password = data.get('password')
    role = data.get('role', 'student')
    full_name = data.get('full_name')
    department_or_block = data.get('department_or_block')
    email = data.get('email')
    
    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'User with this ID/Roll Number already exists'}), 400
        
    user = User(
        username=username,
        password_hash=generate_password_hash(password),
        role=role,
        full_name=full_name,
        department_or_block=department_or_block,
        email=email
    )
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'message': 'User registered successfully'}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Invalid data input'}), 400
        
    user = User.query.filter_by(username=data.get('username')).first()
    
    if user and check_password_hash(user.password_hash, data.get('password')):
        # For simplicity in this non-JWT demo, we return the user details.
        # The frontend will store this state.
        return jsonify({
            'message': 'Login successful',
            'user': {
                'id': user.id,
                'username': user.username,
                'role': user.role,
                'full_name': user.full_name,
                'department_or_block': user.department_or_block
            }
        }), 200
        
    return jsonify({'error': 'Invalid credentials'}), 401

@auth_bp.route('/change-password', methods=['PUT'])
def change_password():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Invalid data input'}), 400
        
    user_id = data.get('user_id')
    current_password = data.get('current_password')
    new_password = data.get('new_password')
    
    if not user_id or not current_password or not new_password:
        return jsonify({'error': 'Missing required fields'}), 400
        
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    if not check_password_hash(user.password_hash, current_password):
        return jsonify({'error': 'Incorrect current password'}), 401
        
    user.password_hash = generate_password_hash(new_password)
    db.session.commit()
    
    return jsonify({'message': 'Password updated successfully'}), 200
