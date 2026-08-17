# API Documentation

## Green Energy EV Platform – REST API Reference

Base URL: `http://localhost:5000/api`

---

## Authentication

### POST `/auth/login`
```json
Request:  { "username": "admin", "password": "secret" }
Response: { "token": "jwt-token", "user": { "id": 1, "role": "admin" } }
```

---

## Health

### GET `/health`
```json
{
  "status": "online",
  "service": "Green Energy EV Platform",
  "version": "1.0.0",
  "database": "connected",
  "environment": "production"
}
```

---

## Energy Monitoring

### GET `/energy/current`
Returns live energy telemetry.
```json
{
  "solar_generation": 320,
  "wind_generation": 165,
  "battery_level": 78,
  "battery_flow_kw": 45,
  "total_consumption": 360,
  "ev_charging_load_kw": 295,
  "facility_load_kw": 65,
  "grid_import_kw": 0,
  "grid_export_kw": 80
}
```

### GET `/energy/history?hours=24`
Returns array of 24 time-series readings.

### GET `/energy/solar`
Returns solar source details and irradiance.

### GET `/energy/wind`
Returns wind turbine details and wind speed.

### GET `/energy/battery`
Returns battery storage SoC and flow rate.

---

## Charging Stations

### GET `/stations`
Returns list of all EV charging bays.
```json
[
  { "id": 1, "station_code": "EV-STATION-01", "name": "HyperCharge Bay 1",
    "status": "charging", "power_rating_kw": 150, "current_power_kw": 112.5,
    "connector_type": "CCS2", "location": "Bay A" }
]
```

### POST `/stations`
Register a new charging station.
```json
Request: { "station_code": "EV-NEW-01", "name": "New Bay", "power_rating_kw": 100, "connector_type": "CCS2" }
```

### PATCH `/stations/{id}/status`
Update station status.
```json
Request:  { "status": "available" }
```

---

## Charging Sessions

### GET `/sessions?status=active`
Returns list of active (or filtered) charging sessions.

### POST `/sessions/start`
Start a new charging session.
```json
Request: { "station_id": 3, "vehicle_model": "Tesla Model Y", "initial_soc_percent": 25 }
```

### POST `/sessions/{id}/stop`
Stop an active session.

---

## Smart Scheduling

### GET `/schedule`
Query params: `target_kwh=45&max_power=50&hours=6&mode=pure_green`

```json
{
  "target_kwh": 45,
  "planned_kwh": 44.5,
  "fulfillment_rate_percent": 98.9,
  "mode": "pure_green",
  "estimated_total_cost_usd": 6.42,
  "green_energy_utilization_percent": 96.2,
  "co2_saved_kg": 18.69,
  "schedule_slots": [
    { "slot_index": 1, "time_label": "13:00", "green_energy_index": 95.2,
      "allocated_power_kw": 47.6, "energy_delivered_kwh": 23.8, "is_charging": true }
  ]
}
```

---

## Analytics

### GET `/analytics`
```json
{
  "renewable_energy_generated_kwh": 485,
  "solar_generation_kwh": 320,
  "wind_generation_kwh": 165,
  "battery_storage_percent": 78,
  "energy_consumption_kwh": 360,
  "ev_chargers_total": 40,
  "ev_chargers_available": 24,
  "ev_chargers_occupied": 16,
  "charging_sessions_today": 146,
  "green_utilization_percent": 96.2,
  "co2_avoided_kg": 203.7,
  "cost_savings_usd": 38.80
}
```

---

## Alerts

### GET `/alerts`
Returns recent system notifications sorted by timestamp descending.
```json
[
  { "id": 1, "title": "High Solar Output Detected", "severity": "success",
    "category": "solar_peak", "is_read": false }
]
```
