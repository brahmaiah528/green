import random
from datetime import datetime, timedelta
from ..utils.db import db
from ..models.energy import EnergyReading, EnergySource, BatteryStorage
from ..models.station import ChargingStation

class EnergyService:
    @staticmethod
    def get_current_telemetry():
        """Returns the most recent energy telemetry reading, generating one if DB is freshly seeded."""
        latest = EnergyReading.query.order_by(EnergyReading.timestamp.desc()).first()
        if not latest:
            # Generate initial realistic telemetry
            latest = EnergyReading(
                solar_generation_kw=320.0,
                wind_generation_kw=165.0,
                battery_level_percent=78.0,
                battery_flow_kw=45.0,
                grid_import_kw=0.0,
                grid_export_kw=80.0,
                ev_charging_load_kw=295.0,
                facility_load_kw=65.0,
                total_consumption_kw=360.0
            )
            db.session.add(latest)
            db.session.commit()
        return latest.to_dict()

    @staticmethod
    def get_history(hours=24):
        """Returns historical time-series readings for graphing."""
        since = datetime.utcnow() - timedelta(hours=hours)
        readings = EnergyReading.query.filter(EnergyReading.timestamp >= since).order_by(EnergyReading.timestamp.asc()).all()
        if not readings:
            # Seed 24 hour historical curve
            base_time = datetime.utcnow() - timedelta(hours=24)
            simulated = []
            for i in range(24):
                t = base_time + timedelta(hours=i)
                hour = t.hour
                # Sun curve peak around 13:00
                solar = max(0.0, 380.0 * (1 - ((hour - 13) / 6.5) ** 2)) if 6 <= hour <= 19 else 0.0
                wind = 120.0 + 40.0 * (0.5 + 0.5 * (i % 5 - 2) / 2.0)
                ev_load = 180.0 + (120.0 if 8 <= hour <= 20 else 20.0)
                facility = 50.0 + (25.0 if 9 <= hour <= 18 else 10.0)
                total_load = ev_load + facility
                green_total = solar + wind
                surplus = green_total - total_load
                
                bat_flow = min(100.0, max(-80.0, surplus * 0.6))
                grid_exp = max(0.0, surplus - bat_flow) if surplus > 0 else 0.0
                grid_imp = max(0.0, -surplus) if surplus < 0 else 0.0

                reading = EnergyReading(
                    timestamp=t,
                    solar_generation_kw=round(solar, 1),
                    wind_generation_kw=round(wind, 1),
                    battery_level_percent=round(60.0 + 25.0 * (0.5 + 0.5 * (i % 6 - 3) / 3.0), 1),
                    battery_flow_kw=round(bat_flow, 1),
                    grid_import_kw=round(grid_imp, 1),
                    grid_export_kw=round(grid_exp, 1),
                    ev_charging_load_kw=round(ev_load, 1),
                    facility_load_kw=round(facility, 1),
                    total_consumption_kw=round(total_load, 1)
                )
                db.session.add(reading)
                simulated.append(reading)
            db.session.commit()
            readings = simulated

        return [r.to_dict() for r in readings]
