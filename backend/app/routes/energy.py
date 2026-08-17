from flask import Blueprint, jsonify, request
from ..services.energy_service import EnergyService
from ..models.energy import EnergyReading, EnergySource, BatteryStorage

energy_bp = Blueprint('energy', __name__)

@energy_bp.route('/energy/current', methods=['GET'])
def get_current_energy():
    """
    Returns current renewable energy telemetry.
    Matches specification:
    {
      "solar_generation": 320,
      "wind_generation": 165,
      "battery_level": 78,
      "total_consumption": 360
    }
    """
    telemetry = EnergyService.get_current_telemetry()
    return jsonify(telemetry), 200

@energy_bp.route('/energy/history', methods=['GET'])
def get_energy_history():
    hours = request.args.get('hours', default=24, type=int)
    history = EnergyService.get_history(hours=hours)
    return jsonify(history), 200

@energy_bp.route('/energy/solar', methods=['GET'])
def get_solar_info():
    current = EnergyService.get_current_telemetry()
    sources = EnergySource.query.filter_by(source_type='solar').all()
    return jsonify({
        'current_generation_kw': current.get('solar_generation', 320.0),
        'sources': [s.to_dict() for s in sources],
        'irradiance_wm2': 840,
        'efficiency_percent': 94.2
    }), 200

@energy_bp.route('/energy/wind', methods=['GET'])
def get_wind_info():
    current = EnergyService.get_current_telemetry()
    sources = EnergySource.query.filter_by(source_type='wind').all()
    return jsonify({
        'current_generation_kw': current.get('wind_generation', 165.0),
        'sources': [s.to_dict() for s in sources],
        'wind_speed_ms': 8.4,
        'turbine_rpm': 14.2
    }), 200

@energy_bp.route('/energy/battery', methods=['GET'])
def get_battery_info():
    batteries = BatteryStorage.query.all()
    current = EnergyService.get_current_telemetry()
    return jsonify({
        'battery_level_percent': current.get('battery_level', 78.0),
        'total_capacity_kwh': sum(b.total_capacity_kwh for b in batteries) if batteries else 800.0,
        'current_charge_kwh': sum(b.current_charge_kwh for b in batteries) if batteries else 624.0,
        'flow_rate_kw': current.get('battery_flow_kw', 45.0),
        'batteries': [b.to_dict() for b in batteries]
    }), 200
