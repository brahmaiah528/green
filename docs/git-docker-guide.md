# Git & Docker Technical Assignment Walkthrough Guide

## Green Energy Monitoring and Smart EV Charging Management Platform

---

## 1. Quick Reference Commands

### Git Inspection
```bash
# View complete branching graph
git log --oneline --graph --all

# Inspect current status and branch
git status
git branch -a
```

### Docker Operations
```bash
# Build and start all 4 services in detached mode
docker compose up -d --build

# Verify container statuses and port mappings
docker compose ps

# View live service logs
docker compose logs -f backend
docker compose logs -f frontend

# Stop containers
docker compose down
```

### Verification Endpoints
```bash
# Health Check
curl http://localhost:5000/api/health

# Current Energy Telemetry
curl http://localhost:5000/api/energy/current

# EV Charging Stations
curl http://localhost:5000/api/stations

# Aggregated Analytics
curl http://localhost:5000/api/analytics

# Smart Green Scheduler
curl "http://localhost:5000/api/schedule?target_kwh=45&max_power=50&hours=6&mode=pure_green"
```

---

## 2. Screenshot Checklist for Assignment Report

| # | Item to Capture | Command / Location | Expected Output / Visual |
|---|---|---|---|
| 1 | **Project Directory Tree** | VS Code Explorer | Full tree: `backend/`, `frontend/`, `database/`, `docs/`, `docker-compose.yml` |
| 2 | **Git Repository Status** | `git status` | Clean working tree on `development` or `main` |
| 3 | **Branching History** | `git branch -a` | Shows `main`, `development`, `feature/*`, `release/*`, `hotfix/*` |
| 4 | **Commit Log Graph** | `git log --oneline --graph --all` | Tree graph with feature merges and hotfix backports |
| 5 | **Backend Dockerfile** | `backend/Dockerfile` | Python 3.12-slim base, gunicorn WSGI, healthcheck |
| 6 | **Frontend Dockerfile** | `frontend/Dockerfile` | Node 20 builder stage -> Nginx Alpine production image |
| 7 | **Compose Orchestration** | `docker-compose.yml` | 4 services (`frontend`, `backend`, `database`, `redis`) + volumes & networks |
| 8 | **Container Build** | `docker compose build` | Successful build of both images |
| 9 | **Container Up** | `docker compose up -d` | All 4 containers started |
| 10 | **Container Process List** | `docker compose ps` | `green_energy_frontend`, `backend`, `database`, `redis` in `Up` state |
| 11 | **Web Dashboard UI** | `http://localhost:3000` | Dark glassmorphic interface with live animated energy flows & charger cards |
| 12 | **Backend API JSON** | `http://localhost:5000/api/health` | Status online JSON payload |
| 13 | **Unit Test Suite** | `pytest tests/ -v` | 7 passed unit & integration tests |
| 14 | **CI/CD Pipeline** | `.github/workflows/ci.yml` | Multi-job GitHub Actions workflow |

---

## 3. Merge Conflict Demonstration Scenario

To demonstrate resolving a merge conflict (e.g. for `backend/app.py` port configuration):

```bash
# 1. Developer A branch
git checkout -b feature/port-a
# Edit backend/app.py -> set PORT = 5000
git commit -am "feat: configure backend port 5000"

# 2. Developer B branch
git checkout development
git checkout -b feature/port-b
# Edit backend/app.py -> set PORT = 5001
git commit -am "feat: configure backend port 5001"

# 3. Merge first branch
git checkout development
git merge feature/port-a

# 4. Attempt merging second branch -> CONFLICT triggered
git merge feature/port-b
# Git output: CONFLICT (content): Merge conflict in backend/app.py

# 5. Resolve conflict manually in editor, selecting PORT = 5001
git add backend/app.py
git commit -m "fix: resolve backend port merge conflict to use port 5001"
```

---

## 4. Architectural Summary

```text
       [ User Browser ]
              │ :3000
              ▼
   ┌──────────────────────┐
   │ React 18 + Nginx     │
   │ (Frontend Container) │
   └──────────┬───────────┘
              │ :5000
              ▼
   ┌──────────────────────┐
   │ Flask REST API       │
   │ (Backend Container)  │
   └─────┬──────────┬─────┘
         │          │
         ▼          ▼
   ┌───────────┐  ┌───────────┐
   │ PostgreSQL│  │ Redis     │
   │ (Database)│  │ (Cache)   │
   └───────────┘  └───────────┘
```
