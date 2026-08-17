# Architecture Documentation

## Green Energy Monitoring and Smart EV Charging Management Platform

---

## 1. System Overview

This platform is a centralized, cloud-ready system for monitoring renewable energy sources (solar, wind), battery storage facilities, EV charging infrastructure, and individual charging sessions in real time.

```
                          USERS
        ┌────────────────────┼────────────────────┐
        │                   │                    │
     EV Owner           Operator          Utility Admin
        │                   │                    │
        └────────────────────┼────────────────────┘
                             │ HTTP
                             ▼
                   ┌──────────────────┐
                   │  React Frontend  │
                   │  (Nginx, :3000)  │
                   └────────┬─────────┘
                            │ REST API
                            ▼
                   ┌──────────────────┐
                   │  Flask Backend   │
                   │  (Gunicorn :5000)│
                   └─────┬──────┬─────┘
                         │      │
              ┌──────────┘      └───────────┐
              ▼                             ▼
     ┌─────────────────┐         ┌────────────────┐
     │   PostgreSQL 16  │         │  Redis 7-alpine│
     │   (Port 5432)   │         │  (Port 6379)   │
     └─────────────────┘         └────────────────┘
```

---

## 2. Docker Network Topology

All services communicate via the `energy-network` Docker bridge network.

```
energy-network (bridge)
├── green_energy_frontend   → Port 3000:80
├── green_energy_backend    → Port 5000:5000
├── green_energy_database   → Port 5432:5432
└── green_energy_redis      → Port 6379:6379
```

Internal DNS resolution allows:
- `backend` → backend container hostname
- `database` → PostgreSQL container hostname
- `redis` → Redis container hostname

---

## 3. Backend Architecture

The Flask backend uses an **Application Factory pattern** (`create_app()`) to support multiple configurations (testing, development, production).

### Blueprint Structure

| Blueprint | URL Prefix | Responsibilities |
|---|---|---|
| `health_bp` | `/api/health` | System status, DB connectivity |
| `energy_bp` | `/api/energy/*` | Solar, wind, battery telemetry |
| `stations_bp` | `/api/stations` | CRUD charging stations |
| `sessions_bp` | `/api/sessions` | Charging session lifecycle |
| `scheduling_bp` | `/api/schedule` | Smart green energy scheduler |
| `analytics_bp` | `/api/analytics` | Aggregated operational metrics |
| `auth_bp` | `/api/auth/*` | Authentication & alerts |

### Service Layer

| Service | Responsibility |
|---|---|
| `EnergyService` | Telemetry retrieval and 24h historical data generation |
| `SchedulerService` | Smart green charging optimization algorithm |
| `NotificationService` | Alert creation and retrieval |

---

## 4. Database Schema

```
users ──────────────────────────────────────┐
charging_stations ──────────────────────────┤
charging_sessions ──→ [station, user]       │
energy_readings    (time-series)            │
energy_sources                              │
battery_storage                             │
charging_schedules ──→ [station]            │
system_notifications                        │
billing_records ──→ [session, user] ────────┘
```

---

## 5. Smart Scheduling Algorithm

The scheduler computes optimal 30-minute charging windows based on:

1. **Solar Intensity Forecast**: Parabolic model peaking at 13:00
2. **Wind Variability**: Periodic coefficient (0.65–0.9)
3. **Renewable Green Index**: Combined weighted score
4. **Tariff Optimization**: Lower tariff during green surplus windows
5. **Mode Selection**: `pure_green` | `balanced` | `fast_boost`

Formula for green index:
```
green_index = min(1.0, solar_intensity * 0.7 + wind_intensity * 0.3)
```

---

## 6. GitFlow Branching Model

```
main (production stable)
  │
  └── development (integration)
        ├── feature/user-authentication
        ├── feature/energy-monitoring
        ├── feature/ev-charging
        ├── feature/smart-scheduling
        └── feature/analytics

release/v1.0 ──→ main
hotfix/charger-status-error ──→ main + development
```
