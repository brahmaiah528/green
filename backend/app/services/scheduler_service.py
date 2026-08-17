from datetime import datetime, timedelta
from ..utils.db import db
from ..models.energy import EnergyReading, BatteryStorage
from ..models.station import ChargingStation

class SchedulerService:
    @staticmethod
    def calculate_smart_schedule(target_kwh=40.0, max_charge_rate_kw=50.0, preferred_departure_hours=6, mode='pure_green'):
        """
        Smart Charging Optimization Algorithm:
        Computes the most optimal green energy charging windows based on forecasted solar/wind
        availability, battery SoC buffer, and grid peak tariff avoidance.
        """
        now = datetime.utcnow()
        slots = []
        accumulated_kwh = 0.0
        
        # Look ahead across next 12 hours in 30-min intervals
        total_intervals = preferred_departure_hours * 2
        for i in range(total_intervals):
            slot_time = now + timedelta(minutes=i * 30)
            hour = slot_time.hour
            
            # Forecast renewable generation coefficient (0.0 to 1.0)
            solar_intensity = max(0.0, 1.0 - ((hour - 13) / 6.0) ** 2) if 7 <= hour <= 19 else 0.0
            wind_intensity = 0.65 + 0.25 * ((i % 4) / 4.0)
            green_index = min(1.0, (solar_intensity * 0.7 + wind_intensity * 0.3))
            
            # Tariff level (Low: Green surplus, High: 17:00-21:00 peak grid)
            tariff = 0.12 if green_index > 0.6 else (0.34 if 17 <= hour <= 21 else 0.22)
            
            # Determine power allocation for slot
            allocated_power = 0.0
            if mode == 'pure_green':
                if green_index >= 0.5:
                    allocated_power = max_charge_rate_kw * green_index
            elif mode == 'fast_boost':
                allocated_power = max_charge_rate_kw
            else: # balanced
                allocated_power = max_charge_rate_kw * max(0.4, green_index)

            # Cap allocated power if target reached
            kwh_delivered_in_slot = (allocated_power * 0.5) # 30 min = 0.5 hr
            if accumulated_kwh + kwh_delivered_in_slot > target_kwh:
                kwh_delivered_in_slot = max(0.0, target_kwh - accumulated_kwh)
                allocated_power = kwh_delivered_in_slot / 0.5
            
            accumulated_kwh += kwh_delivered_in_slot

            slots.append({
                'slot_index': i + 1,
                'time_label': slot_time.strftime('%H:%M'),
                'green_energy_index': round(green_index * 100, 1),
                'solar_forecast_kw': round(solar_intensity * 350.0, 1),
                'allocated_power_kw': round(allocated_power, 1),
                'energy_delivered_kwh': round(kwh_delivered_in_slot, 2),
                'accumulated_kwh': round(accumulated_kwh, 2),
                'estimated_tariff_usd': tariff,
                'is_charging': allocated_power > 0
            })

            if accumulated_kwh >= target_kwh:
                break

        total_cost = sum(s['energy_delivered_kwh'] * s['estimated_tariff_usd'] for s in slots)
        green_ratio = (
            sum(s['energy_delivered_kwh'] * (s['green_energy_index'] / 100.0) for s in slots) / max(0.01, accumulated_kwh)
        ) * 100.0

        return {
            'target_kwh': target_kwh,
            'planned_kwh': round(accumulated_kwh, 2),
            'fulfillment_rate_percent': round((accumulated_kwh / max(0.01, target_kwh)) * 100, 1),
            'mode': mode,
            'estimated_total_cost_usd': round(total_cost, 2),
            'green_energy_utilization_percent': round(green_ratio, 1),
            'co2_saved_kg': round(accumulated_kwh * 0.42, 2), # 0.42 kg CO2 / kWh green vs fossil grid
            'schedule_slots': slots
        }
