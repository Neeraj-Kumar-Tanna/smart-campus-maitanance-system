from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False) # Roll Number or Employee ID
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum('student', 'faculty', 'admin_college', 'admin_hostel', 'worker', name='user_roles'), nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    department_or_block = db.Column(db.String(100), nullable=True)
    email = db.Column(db.String(120), unique=True, nullable=True)

    complaints = db.relationship('Complaint', backref='author', lazy=True)

class Complaint(db.Model):
    __tablename__ = 'complaints'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    type = db.Column(db.Enum('college', 'hostel', name='complaint_types'), nullable=False)
    category = db.Column(db.String(50), nullable=False) # e.g., Electrical, Plumbing, Cleaning, IT
    location_block = db.Column(db.String(100), nullable=False)
    room_number = db.Column(db.String(50), nullable=True)
    description = db.Column(db.Text, nullable=False)
    status = db.Column(db.Enum('submitted', 'assigned', 'in_progress', 'resolved', 'verified', name='complaint_statuses'), default='submitted')
    media_path = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    assignments = db.relationship('Assignment', backref='complaint', lazy=True)

class Assignment(db.Model):
    __tablename__ = 'assignments'
    id = db.Column(db.Integer, primary_key=True)
    complaint_id = db.Column(db.Integer, db.ForeignKey('complaints.id'), nullable=False)
    worker_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    assigned_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    assigned_at = db.Column(db.DateTime, default=datetime.utcnow)
    worker_notes = db.Column(db.Text, nullable=True)
    resolution_media_path = db.Column(db.String(255), nullable=True)
