from flask import Blueprint, jsonify, request
from ..utils.db import db
from ..models.station import ChargingStation

stations_bp = Blueprint('stations', __name__)

@stations_bp.route('/stations', methods=['GET'])
def get_stations():
    """
    Returns list of charging stations.
    Example:
    [
      { "id": 1, "station": "EV-STATION-01", "status": "available" },
      { "id": 2, "station": "EV-STATION-02", "status": "charging" }
    ]
    """
    stations = ChargingStation.query.all()
    if not stations:
        # Seed default 8 stations if table is empty
        default_stations = [
            ChargingStation(station_code='EV-STATION-01', name='HyperCharge Bay 1', location='Bay A - Fast DC Hub', power_rating_kw=150.0, connector_type='CCS2', status='charging', current_power_kw=112.5),
            ChargingStation(station_code='EV-STATION-02', name='HyperCharge Bay 2', location='Bay A - Fast DC Hub', power_rating_kw=150.0, connector_type='CCS2', status='charging', current_power_kw=88.0),
            ChargingStation(station_code='EV-STATION-03', name='EcoCharge Bay 3', location='Bay B - Solar Canopy', power_rating_kw=50.0, connector_type='Type 2', status='available', current_power_kw=0.0),
            ChargingStation(station_code='EV-STATION-04', name='EcoCharge Bay 4', location='Bay B - Solar Canopy', power_rating_kw=50.0, connector_type='Type 2', status='charging', current_power_kw=44.2),
            ChargingStation(station_code='EV-STATION-05', name='Tesla FastPort Bay 5', location='Bay C - Express Hub', power_rating_kw=250.0, connector_type='Tesla/NACS', status='charging', current_power_kw=185.0),
            ChargingStation(station_code='EV-STATION-06', name='EcoCharge Bay 6', location='Bay B - Solar Canopy', power_rating_kw=50.0, connector_type='Type 2', status='available', current_power_kw=0.0),
            ChargingStation(station_code='EV-STATION-07', name='HeavyDuty Truck Bay 7', location='Bay D - Fleet Depot', power_rating_kw=350.0, connector_type='CCS2', status='available', current_power_kw=0.0),
            ChargingStation(station_code='EV-STATION-08', name='EcoCharge Bay 8', location='Bay B - Solar Canopy', power_rating_kw=22.0, connector_type='Type 2', status='fault', current_power_kw=0.0),
        ]
        db.session.add_all(default_stations)
        db.session.commit()
        stations = default_stations

    return jsonify([s.to_dict() for s in stations]), 200

@stations_bp.route('/stations/<int:station_id>', methods=['GET'])
def get_station(station_id):
    station = ChargingStation.query.get_or_404(station_id)
    return jsonify(station.to_dict()), 200

@stations_bp.route('/stations', methods=['POST'])
def create_station():
    data = request.get_json() or {}
    required = ['station_code', 'name', 'power_rating_kw', 'connector_type']
    for field in required:
        if field not in data:
            return jsonify({'error': f'Missing required field: {field}'}), 400

    station = ChargingStation(
        station_code=data['station_code'],
        name=data['name'],
        location=data.get('location', 'General Parking'),
        power_rating_kw=float(data['power_rating_kw']),
        connector_type=data['connector_type'],
        status=data.get('status', 'available'),
        current_power_kw=0.0
    )
    db.session.add(station)
    db.session.commit()
    return jsonify(station.to_dict()), 210

@stations_bp.route('/stations/<int:station_id>/status', methods=['PATCH'])
def update_station_status(station_id):
    station = ChargingStation.query.get_or_404(station_id)
    data = request.get_json() or {}
    new_status = data.get('status')
    if new_status:
        station.status = new_status
        if new_status != 'charging':
            station.current_power_kw = 0.0
        db.session.commit()
    return jsonify(station.to_dict()), 200
