from werkzeug.security import generate_password_hash
from app import create_app
from models import db, User
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

# First create the database if it doesn't exist
try:
    # Use standard default XAMPP connection for creating DB
    connection = pymysql.connect(host='localhost', user='root', password='')
    cursor = connection.cursor()
    cursor.execute('CREATE DATABASE IF NOT EXISTS smart_campus_db')
    cursor.close()
    connection.close()
    print("Database `smart_campus_db` ensured.")
except Exception as e:
    print("Warning: Could not auto-create database (might already exist or incorrect creds).", e)

app = create_app()

with app.app_context():
    db.create_all()
    
    # Check if users exist
    if User.query.first() is None:
        print("Seeding initial data...")
        
        users = [
            User(username="admin1", password_hash=generate_password_hash("password"), role="admin_college", full_name="College Admin", email="admin1@college.edu"),
            User(username="hosteladmin", password_hash=generate_password_hash("password"), role="admin_hostel", full_name="Hostel Warden", email="warden@college.edu"),
            User(username="student1", password_hash=generate_password_hash("password"), role="student", full_name="Neeraj Kumar", department_or_block="CS", email="student1@college.edu"),
            User(username="faculty1", password_hash=generate_password_hash("password"), role="faculty", full_name="Dr. Smith", department_or_block="EE", email="smith@college.edu"),
            User(username="worker1", password_hash=generate_password_hash("password"), role="worker", full_name="John Plumber", department_or_block="Plumbing", email="john@college.edu"),
            User(username="worker2", password_hash=generate_password_hash("password"), role="worker", full_name="Mike Electrician", department_or_block="Electrical", email="mike@college.edu"),
        ]
        
        db.session.bulk_save_objects(users)
        db.session.commit()
        print("Seeded test users successfully!")
        print("You can log in with username: 'student1', 'admin1', 'worker1' and password: 'password'")
    else:
        print("Database already has data. Skipping seed.")
