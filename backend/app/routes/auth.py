from flask import Blueprint, jsonify, request
from ..utils.db import db
from ..models.user import User
from ..services.notification_service import NotificationService

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    username = data.get('username')
    password = data.get('password')

    user = User.query.filter_by(username=username).first()
    if user and user.check_password(password):
        return jsonify({
            'message': 'Login successful',
            'token': f'fake-jwt-token-for-{user.username}',
            'user': user.to_dict()
        }), 200

    # Default demo fallback
    if username in ['admin', 'operator', 'user'] and password:
        return jsonify({
            'message': 'Login successful (demo mode)',
            'token': f'demo-jwt-token-{username}',
            'user': {
                'id': 1,
                'username': username,
                'role': 'admin' if username == 'admin' else 'operator',
                'full_name': 'Green Ops Admin'
            }
        }), 200

    return jsonify({'error': 'Invalid credentials'}), 401

@auth_bp.route('/alerts', methods=['GET'])
def get_alerts():
    alerts = NotificationService.get_recent()
    return jsonify(alerts), 200
