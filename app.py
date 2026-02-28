from flask import Flask, jsonify, render_template
from flask_cors import CORS
from config import Config
from models import db

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    CORS(app)
    db.init_app(app)
    
    @app.route('/api/health')
    def health_check():
        return jsonify({'status': 'ok', 'message': 'API is running'})
        
    # Register Blueprints
    from routes.auth import auth_bp
    from routes.complaints import complaints_bp
    from routes.admin import admin_bp
    from routes.worker import worker_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(complaints_bp, url_prefix='/api/complaints')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(worker_bp, url_prefix='/api/worker')
    
    @app.route('/')
    def index():
        return render_template('index.html')
    
    return app

if __name__ == '__main__':
    app = create_app()
    with app.app_context():
        # Make sure the MySQL database exists before creating tables
        try:
            db.create_all()
            print("Database tables created successfully!")
        except Exception as e:
            print(f"Error creating tables: {e}")
            print("Please ensure your MySQL server is running and the database 'smart_campus_db' exists.")
            
    app.run(debug=True, port=5000)
