from datetime import datetime
from flask import Blueprint, jsonify, request
from ..utils.db import db
from ..models.session import ChargingSession
from ..models.station import ChargingStation
from ..models.notification import SystemNotification

sessions_bp = Blueprint('sessions', __name__)

@sessions_bp.route('/sessions', methods=['GET'])
def get_sessions():
    status_filter = request.args.get('status')
    query = ChargingSession.query
    if status_filter:
        query = query.filter_by(status=status_filter)
    sessions = query.order_by(ChargingSession.start_time.desc()).all()
    if not sessions and not status_filter:
        # Seed realistic active sessions
        stations = ChargingStation.query.all()
        if stations:
            s1 = ChargingSession(
                station_id=1,
                vehicle_model='Porsche Taycan 4S',
                initial_soc_percent=24,
                current_soc_percent=68,
                energy_delivered_kwh=48.6,
                charging_power_kw=112.5,
                green_energy_percentage=96.5,
                cost_per_kwh=0.22,
                total_cost=10.69,
                status='active'
            )
            s2 = ChargingSession(
                station_id=2,
                vehicle_model='Hyundai Ioniq 5',
                initial_soc_percent=38,
                current_soc_percent=71,
                energy_delivered_kwh=32.4,
                charging_power_kw=88.0,
                green_energy_percentage=100.0,
                cost_per_kwh=0.20,
                total_cost=6.48,
                status='active'
            )
            db.session.add_all([s1, s2])
            db.session.commit()
            sessions = [s1, s2]

    return jsonify([s.to_dict() for s in sessions]), 200

@sessions_bp.route('/sessions/start', methods=['POST'])
def start_session():
    data = request.get_json() or {}
    station_id = data.get('station_id')
    vehicle_model = data.get('vehicle_model', 'Electric Vehicle')
    initial_soc = data.get('initial_soc_percent', 25)

    station = ChargingStation.query.get(station_id)
    if not station:
        return jsonify({'error': 'Station not found'}), 404
    if station.status != 'available':
        return jsonify({'error': f'Station is currently {station.status}'}), 400

    station.status = 'charging'
    station.current_power_kw = station.power_rating_kw * 0.85

    session = ChargingSession(
        station_id=station.id,
        vehicle_model=vehicle_model,
        initial_soc_percent=initial_soc,
        current_soc_percent=initial_soc,
        energy_delivered_kwh=0.5,
        charging_power_kw=station.current_power_kw,
        green_energy_percentage=100.0,
        status='active'
    )
    db.session.add(session)
    db.session.commit()

    return jsonify({
        'message': 'Charging session started successfully',
        'session': session.to_dict(),
        'station': station.to_dict()
    }), 201

@sessions_bp.route('/sessions/<int:session_id>/stop', methods=['POST'])
def stop_session(session_id):
    session = ChargingSession.query.get_or_404(session_id)
    if session.status != 'active':
        return jsonify({'error': 'Session is already finished'}), 400

    session.end_time = datetime.utcnow()
    session.status = 'completed'
    session.total_cost = round(session.energy_delivered_kwh * session.cost_per_kwh, 2)

    if session.station:
        session.station.status = 'available'
        session.station.current_power_kw = 0.0

    # Add notification
    notif = SystemNotification(
        title=f"Charging Completed - {session.vehicle_model}",
        message=f"Delivered {session.energy_delivered_kwh:.1f} kWh ({session.green_energy_percentage:.0f}% green). Total: ${session.total_cost:.2f}",
        severity='success',
        category='general'
    )
    db.session.add(notif)
    db.session.commit()

    return jsonify({
        'message': 'Charging session completed',
        'session': session.to_dict()
    }), 200
