from datetime import datetime
from ..utils.db import db

class EnergyReading(db.Model):
    __tablename__ = 'energy_readings'

    id = db.Column(db.Integer, primary_key=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    solar_generation_kw = db.Column(db.Float, default=0.0)
    wind_generation_kw = db.Column(db.Float, default=0.0)
    battery_level_percent = db.Column(db.Float, default=75.0)
    battery_flow_kw = db.Column(db.Float, default=0.0)
    grid_import_kw = db.Column(db.Float, default=0.0)
    grid_export_kw = db.Column(db.Float, default=0.0)
    ev_charging_load_kw = db.Column(db.Float, default=0.0)
    facility_load_kw = db.Column(db.Float, default=0.0)
    total_consumption_kw = db.Column(db.Float, default=0.0)

    def to_dict(self):
        return {
            'id': self.id,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'solar_generation': round(self.solar_generation_kw, 1),
            'solar_generation_kw': round(self.solar_generation_kw, 1),
            'wind_generation': round(self.wind_generation_kw, 1),
            'wind_generation_kw': round(self.wind_generation_kw, 1),
            'renewable_total_kw': round(self.solar_generation_kw + self.wind_generation_kw, 1),
            'battery_level': round(self.battery_level_percent, 1),
            'battery_level_percent': round(self.battery_level_percent, 1),
            'battery_flow_kw': round(self.battery_flow_kw, 1),
            'grid_import_kw': round(self.grid_import_kw, 1),
            'grid_export_kw': round(self.grid_export_kw, 1),
            'ev_charging_load_kw': round(self.ev_charging_load_kw, 1),
            'facility_load_kw': round(self.facility_load_kw, 1),
            'total_consumption': round(self.total_consumption_kw, 1),
            'total_consumption_kw': round(self.total_consumption_kw, 1)
        }

class EnergySource(db.Model):
    __tablename__ = 'energy_sources'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    source_type = db.Column(db.String(50), nullable=False) # solar, wind, hydro, grid
    capacity_kw = db.Column(db.Float, nullable=False)
    location = db.Column(db.String(150))
    is_active = db.Column(db.Boolean, default=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'source_type': self.source_type,
            'capacity_kw': self.capacity_kw,
            'location': self.location,
            'is_active': self.is_active
        }

class BatteryStorage(db.Model):
    __tablename__ = 'battery_storage'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    total_capacity_kwh = db.Column(db.Float, nullable=False)
    current_charge_kwh = db.Column(db.Float, nullable=False)
    max_charge_rate_kw = db.Column(db.Float, nullable=False)
    max_discharge_rate_kw = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(30), default='idle') # charging, discharging, idle, maintenance
    health_percentage = db.Column(db.Float, default=100.0)

    def to_dict(self):
        soc = (self.current_charge_kwh / self.total_capacity_kwh * 100.0) if self.total_capacity_kwh else 0
        return {
            'id': self.id,
            'name': self.name,
            'total_capacity_kwh': self.total_capacity_kwh,
            'current_charge_kwh': self.current_charge_kwh,
            'soc_percent': round(soc, 1),
            'max_charge_rate_kw': self.max_charge_rate_kw,
            'max_discharge_rate_kw': self.max_discharge_rate_kw,
            'status': self.status,
            'health_percentage': self.health_percentage
        }
