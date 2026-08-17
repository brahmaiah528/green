import os
from flask import Flask
from flask_cors import CORS
from .utils.db import db, get_database_uri
from .routes import (
    health_bp,
    energy_bp,
    stations_bp,
    sessions_bp,
    scheduling_bp,
    analytics_bp,
    auth_bp
)

def create_app(test_config=None):
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    app.config['SQLALCHEMY_DATABASE_URI'] = get_database_uri()
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'green-energy-super-secret-key')

    if test_config:
        app.config.update(test_config)

    db.init_app(app)

    # Register Blueprints under /api prefix
    app.register_blueprint(health_bp, url_prefix='/api')
    app.register_blueprint(energy_bp, url_prefix='/api')
    app.register_blueprint(stations_bp, url_prefix='/api')
    app.register_blueprint(sessions_bp, url_prefix='/api')
    app.register_blueprint(scheduling_bp, url_prefix='/api')
    app.register_blueprint(analytics_bp, url_prefix='/api')
    app.register_blueprint(auth_bp, url_prefix='/api')

    with app.app_context():
        # Automatically create tables if not existing
        try:
            db.create_all()
        except Exception as e:
            print(f"Database initialization notice: {e}")

    return app

# Default app instance for WSGI runners
app = create_app()
