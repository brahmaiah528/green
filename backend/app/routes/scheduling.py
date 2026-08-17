from flask import Blueprint, jsonify, request
from ..services.scheduler_service import SchedulerService

scheduling_bp = Blueprint('scheduling', __name__)

@scheduling_bp.route('/schedule', methods=['GET'])
def get_schedule_plan():
    """
    Computes and returns the optimal green-energy charging plan.
    Query parameters:
      - target_kwh: float (default 45.0)
      - max_power: float (default 50.0)
      - hours: int (default 6)
      - mode: pure_green | balanced | fast_boost
    """
    target_kwh = request.args.get('target_kwh', default=45.0, type=float)
    max_power = request.args.get('max_power', default=50.0, type=float)
    hours = request.args.get('hours', default=6, type=int)
    mode = request.args.get('mode', default='pure_green')

    plan = SchedulerService.calculate_smart_schedule(
        target_kwh=target_kwh,
        max_charge_rate_kw=max_power,
        preferred_departure_hours=hours,
        mode=mode
    )
    return jsonify(plan), 200
