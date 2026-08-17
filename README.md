# Green Energy Monitoring and Smart EV Charging Management Platform

A modern, containerized digital platform engineered to monitor renewable energy generation (solar & wind), track battery storage facilities, manage intelligent EV charging stations, optimize charging schedules according to green energy availability, and provide real-time operational analytics.

---

## Architecture Overview

```
                                  [ User Browser ]
                                         │
                                         ▼ (Port 3000)
                    ┌─────────────────────────────────────────┐
                    │      Frontend (React 18 + Vite + Nginx) │
                    │      - Animated Energy Flow Telemetry   │
                    │      - Smart Charger Bay Management     │
                    │      - Renewable Peak Optimizer         │
                    └────────────────────┬────────────────────┘
                                         │ (Port 5000)
                                         ▼
                    ┌─────────────────────────────────────────┐
                    │          Backend API (Python Flask)     │
                    │      - RESTful Endpoints                │
                    │      - Smart Scheduling Engine          │
                    │      - JWT Auth & Role-Based Access     │
                    └──────────────┬──────────────────┬───────┘
                                   │                  │
                                   ▼                  ▼
                    ┌──────────────────────┐  ┌───────────────┐
                    │ PostgreSQL Database  │  │  Redis Cache  │
                    │ (Port 5432)          │  │  (Port 6379)  │
                    └──────────────────────┘  └───────────────┘
```

---

## Features

- **Renewable Energy Telemetry**: Real-time monitoring of solar irradiance/generation, wind turbine output, and battery storage State-of-Charge (SoC).
- **Smart EV Charging Scheduler**: Dynamically matches active EV charging loads to available green power peaks to minimize carbon intensity and grid import tariffs.
- **Station & Bay Management**: Live overview of charging station bays (`available`, `charging`, `fault`, `reserved`) with remote start/stop operations.
- **Active Session Metering**: Real-time calculation of delivered kWh, live wattage, charging duration, and accrued cost.
- **Fault Detection & Alerts**: Automated notifications for overvoltage, ground faults, grid overload warnings, and peak tariff events.
- **Analytics & Carbon Offset**: 24-hour historical generation vs. consumption curves, renewable utilization percentage, and estimated CO₂ reduction.
- **Dockerized Multi-Service Deployment**: Single command setup using Docker Compose with volume persistence and healthcheck orchestration.

---

## Project Structure

```
green-energy-ev-platform/
├── frontend/                 # React 18 + Vite + CSS Design System
│   ├── src/
│   │   ├── components/       # EnergyFlow, ChargerGrid, Analytics, Scheduler, Alerts
│   │   ├── services/         # Centralized API service client
│   │   ├── App.jsx           # Main Dashboard application
│   │   └── index.css         # Dark glassmorphic design system
│   ├── Dockerfile            # Multi-stage production Nginx Alpine build
│   ├── nginx.conf            # SPA routing & reverse proxy configuration
│   └── package.json
│
├── backend/                  # Python Flask REST API
│   ├── app/
│   │   ├── models/           # SQLAlchemy models (User, Station, Session, Energy, Alert)
│   │   ├── routes/           # REST endpoints (health, energy, stations, sessions, schedule, analytics)
│   │   ├── services/         # Smart scheduling & telemetry calculations
│   │   └── utils/            # Database connectors & helpers
│   ├── tests/                # Pytest unit & integration test suites
│   ├── app.py                # Flask entry point
│   ├── requirements.txt      # Python dependencies
│   └── Dockerfile            # Python 3.12-slim production container
│
├── database/
│   ├── schema.sql            # PostgreSQL relational table definitions
│   └── init.sql              # Seed data for stations, telemetry, tariffs & alerts
│
├── docs/
│   ├── architecture.md       # Full architectural breakdown & diagrams
│   ├── api-documentation.md  # Detailed REST API specification
│   └── git-docker-guide.md   # Step-by-step GitFlow & Docker assignment walkthrough
│
├── .github/
│   └── workflows/
│       └── ci.yml            # Automated CI pipeline
├── docker-compose.yml        # Multi-container orchestration
├── .gitignore
├── .dockerignore
├── LICENSE
└── README.md
```

---

## Quick Start (Docker Compose)

### 1. Prerequisites
- [Docker](https://docs.docker.com/get-docker/) (v24+)
- [Docker Compose](https://docs.docker.com/compose/) (v2+)

### 2. Build & Launch Containers
```bash
# Clone the repository
git clone https://github.com/username/green-energy-ev-platform.git
cd green-energy-ev-platform

# Build and start all services in detached mode
docker compose up -d --build
```

### 3. Verify Container Status
```bash
docker compose ps
```

Expected output:
```text
NAME                    STATUS          PORTS
green_energy_frontend   Up              0.0.0.0:3000->80/tcp
green_energy_backend    Up              0.0.0.0:5000->5000/tcp
green_energy_database   Up (healthy)    0.0.0.0:5432->5432/tcp
green_energy_redis      Up (healthy)    0.0.0.0:6379->6379/tcp
```

### 4. Access the Application
- **Frontend Dashboard**: [http://localhost:3000](http://localhost:3000)
- **Backend API Health**: [http://localhost:5000/api/health](http://localhost:5000/api/health)
- **Current Energy API**: [http://localhost:5000/api/energy/current](http://localhost:5000/api/energy/current)
- **Station List API**: [http://localhost:5000/api/stations](http://localhost:5000/api/stations)

### 5. Stop Containers
```bash
docker compose down
```

---

## Local Development (Without Docker)

### Backend Setup
```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
python app.py
```
Backend runs at `http://localhost:5000`.

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

### Running Tests
```bash
cd backend
pytest tests/ -v
```

---

## Git Workflow & Branching Strategy

This project follows a modified **GitFlow** branching strategy:

```text
main (Production)
  │
  └── development (Integration)
        ├── feature/user-authentication
        ├── feature/energy-monitoring
        ├── feature/ev-charging
        ├── feature/smart-scheduling
        └── feature/analytics
```

### Example Feature Branch Workflow
```bash
# Switch to development branch and pull latest
git checkout development
git pull origin development

# Create a feature branch
git checkout -b feature/energy-monitoring

# Stage & Commit changes
git add .
git commit -m "feat: add renewable energy monitoring API"

# Merge back into development
git checkout development
git merge feature/energy-monitoring
```

---

## API Summary

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health and database status |
| `GET` | `/api/energy/current` | Live solar, wind, battery & consumption telemetry |
| `GET` | `/api/energy/history` | 24-hour historical generation/load readings |
| `GET` | `/api/stations` | List all EV charging bays & statuses |
| `POST` | `/api/stations` | Register a new charging station |
| `POST` | `/api/sessions/start` | Start an active EV charging session |
| `POST` | `/api/sessions/stop` | Conclude session and generate billing receipt |
| `GET` | `/api/schedule` | Calculate optimal green charging time windows |
| `GET` | `/api/analytics` | Summary stats (utilization %, CO2 saved, revenue) |
| `GET` | `/api/alerts` | Active infrastructure alerts & fault logs |

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
