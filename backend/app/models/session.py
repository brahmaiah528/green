from datetime import datetime
import uuid
from ..utils.db import db

class ChargingSession(db.Model):
    __tablename__ = 'charging_sessions'

    id = db.Column(db.Integer, primary_key=True)
    session_uid = db.Column(db.String(64), unique=True, default=lambda: f"sess_{uuid.uuid4().hex[:10]}")
    station_id = db.Column(db.Integer, db.ForeignKey('charging_stations.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    vehicle_model = db.Column(db.String(100), default='Electric Vehicle')
    start_time = db.Column(db.DateTime, default=datetime.utcnow)
    end_time = db.Column(db.DateTime, nullable=True)
    initial_soc_percent = db.Column(db.Integer, default=20)
    current_soc_percent = db.Column(db.Integer, default=20)
    energy_delivered_kwh = db.Column(db.Float, default=0.0)
    charging_power_kw = db.Column(db.Float, default=0.0)
    green_energy_percentage = db.Column(db.Float, default=100.0)
    cost_per_kwh = db.Column(db.Float, default=0.22)
    total_cost = db.Column(db.Float, default=0.0)
    status = db.Column(db.String(30), default='active')  # active, completed, cancelled, faulted

    def to_dict(self):
        duration_minutes = 0
        if self.start_time:
            end = self.end_time or datetime.utcnow()
            duration_minutes = max(1, int((end - self.start_time).total_seconds() / 60))

        return {
            'id': self.id,
            'session_uid': self.session_uid,
            'station_id': self.station_id,
            'station_name': self.station.name if self.station else f"Station #{self.station_id}",
            'vehicle_model': self.vehicle_model,
            'start_time': self.start_time.isoformat() if self.start_time else None,
            'end_time': self.end_time.isoformat() if self.end_time else None,
            'duration_minutes': duration_minutes,
            'initial_soc_percent': self.initial_soc_percent,
            'current_soc_percent': self.current_soc_percent,
            'energy_delivered_kwh': round(self.energy_delivered_kwh, 2),
            'charging_power_kw': round(self.charging_power_kw, 1),
            'green_energy_percentage': round(self.green_energy_percentage, 1),
            'cost_per_kwh': self.cost_per_kwh,
            'total_cost': round(self.total_cost, 2),
            'status': self.status
        }
