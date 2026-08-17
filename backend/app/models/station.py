from datetime import datetime
from ..utils.db import db

class ChargingStation(db.Model):
    __tablename__ = 'charging_stations'

    id = db.Column(db.Integer, primary_key=True)
    station_code = db.Column(db.String(50), unique=True, nullable=False)
    name = db.Column(db.String(120), nullable=False)
    location = db.Column(db.String(150), nullable=True)
    power_rating_kw = db.Column(db.Float, nullable=False, default=50.0)
    connector_type = db.Column(db.String(50), nullable=False, default='Type 2')
    status = db.Column(db.String(30), default='available')  # available, charging, fault, reserved, offline
    current_power_kw = db.Column(db.Float, default=0.0)
    firmware_version = db.Column(db.String(30), default='v2.4.1')
    last_heartbeat = db.Column(db.DateTime, default=datetime.utcnow)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    sessions = db.relationship('ChargingSession', backref='station', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'station_code': self.station_code,
            'station': self.station_code, # For compatibility with sample outputs
            'name': self.name,
            'location': self.location,
            'power_rating_kw': self.power_rating_kw,
            'connector_type': self.connector_type,
            'status': self.status,
            'current_power_kw': self.current_power_kw,
            'firmware_version': self.firmware_version,
            'last_heartbeat': self.last_heartbeat.isoformat() if self.last_heartbeat else None
        }
