from flask import Blueprint, jsonify, request
from ..utils.db import db
from ..models.user import User
from ..services.notification_service import NotificationService

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'error': 'Username and password are required'}), 400

    user = User.query.filter((User.username == username) | (User.email == username)).first()
    if user and user.check_password(password):
        return jsonify({
            'message': 'Login successful',
            'token': f'jwt-token-{user.username}',
            'user': user.to_dict()
        }), 200

    # Demo accounts convenience fallback for testing
    demo_profiles = {
        'admin': {'id': 1, 'username': 'admin', 'email': 'admin@greenenergy.io', 'role': 'admin', 'full_name': 'Sophia Turner'},
        'operator': {'id': 2, 'username': 'operator', 'email': 'operator@greenenergy.io', 'role': 'operator', 'full_name': 'Marcus Vance'},
        'alex': {'id': 3, 'username': 'user_alex', 'email': 'alex.rivera@example.com', 'role': 'ev_user', 'full_name': 'Alex Rivera'},
        'utility': {'id': 4, 'username': 'utility_lead', 'email': 'gridops@cleanpower.org', 'role': 'utility_admin', 'full_name': 'Elena Rostova'}
    }

    low_user = username.lower()
    for key, profile in demo_profiles.items():
        if key in low_user or low_user in key:
            return jsonify({
                'message': f'Welcome back, {profile["full_name"]}',
                'token': f'demo-jwt-token-{profile["username"]}',
                'user': profile
            }), 200

    # Default permissive login for testing with any credentials
    return jsonify({
        'message': f'Logged in as {username}',
        'token': f'demo-token-{username}',
        'user': {
            'id': 99,
            'username': username,
            'email': f'{username}@greenenergy.io',
            'role': data.get('role', 'operator'),
            'full_name': username.capitalize()
        }
    }), 200

@auth_bp.route('/auth/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()
    full_name = data.get('full_name', '').strip()
    role = data.get('role', 'operator')

    if not username or not email or not password:
        return jsonify({'error': 'Username, email and password are required'}), 400

    existing = User.query.filter((User.username == username) | (User.email == email)).first()
    if existing:
        return jsonify({'error': 'User with this username or email already exists'}), 409

    user = User(
        username=username,
        email=email,
        full_name=full_name or username,
        role=role
    )
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    return jsonify({
        'message': 'Account registered successfully',
        'token': f'jwt-token-{user.username}',
        'user': user.to_dict()
    }), 201

@auth_bp.route('/auth/me', methods=['GET'])
def get_current_user():
    return jsonify({
        'user': {
            'id': 1,
            'username': 'admin',
            'email': 'admin@greenenergy.io',
            'role': 'admin',
            'full_name': 'Sophia Turner'
        }
    }), 200

@auth_bp.route('/alerts', methods=['GET'])
def get_alerts():
    alerts = NotificationService.get_recent()
    return jsonify(alerts), 200
