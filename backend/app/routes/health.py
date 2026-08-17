import os
from flask import Blueprint, jsonify
from ..utils.db import db

health_bp = Blueprint('health', __name__)

@health_bp.route('/health', methods=['GET'])
def get_health():
    """Service health check endpoint as specified in requirements."""
    db_status = "connected"
    try:
        db.session.execute(db.text("SELECT 1"))
    except Exception as e:
        db_status = f"degraded: {str(e)}"

    return jsonify({
        "status": "online",
        "service": "Green Energy EV Platform",
        "version": "1.0.0",
        "database": db_status,
        "environment": os.getenv("FLASK_ENV", "development")
    }), 200
