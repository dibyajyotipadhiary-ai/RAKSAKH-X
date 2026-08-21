# India Hazard Intelligence Platform

**React + Vite + TypeScript frontend with FastAPI + PostgreSQL + PostGIS + Redis + Alembic backend.**

---

## Architecture

```
Browser (React/Vite/TypeScript)
        │
        ├─ CRUD operations → FastAPI (http://localhost:8000/api/v1)
        │                       │
        │                       ├─ SQLAlchemy (async) → Supabase PostgreSQL + PostGIS
        │                       ├─ Redis (caching, optional)
        │                       └─ Alembic (schema migrations)
        │
        └─ Realtime subscriptions → Supabase Realtime (preserved, direct)
```

> **Authentication**: Supabase Auth is the auth provider. The FastAPI backend validates Supabase JWTs when auth is required. No custom auth system was built.

> **Realtime**: Supabase Realtime is intentionally preserved. FastAPI writes to the same PostgreSQL tables, so INSERT/UPDATE/DELETE events still fire through Supabase Realtime to the frontend.

---

## Running the Project

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18 |
| Python | 3.14+ |
| Redis | Optional (caching degrades gracefully) |

---

### 1. Frontend (React/Vite)

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
# → http://localhost:5173
```

Frontend `.env` (already exists, add your Supabase keys):
```
VITE_APP_NAME="India Hazard Intelligence"
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

---

### 2. Backend (FastAPI)

```bash
cd backend

# Copy and configure environment
cp .env.example .env
# Fill in: DATABASE_URL (Supabase asyncpg URL), SUPABASE_SERVICE_ROLE_KEY, etc.

# Install Python dependencies
pip install -r requirements.txt

# Start backend server
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
# → http://localhost:8000
# → Docs: http://localhost:8000/api/v1/docs
```

> **DATABASE_URL format**: `postgresql+asyncpg://postgres.YOURPROJECT:PASSWORD@aws-0-ap-south-1.pooler.supabase.com:5432/postgres`
> 
> Get this from Supabase → Settings → Database → Connection Pooling (Session mode)

---

### 3. Database Migrations (Alembic)

The `hazards` and `crowd_reports` tables **already exist** in Supabase. Alembic is used only for **new tables**.

```bash
cd backend

# Inspect what the migration will do (safe, no changes)
alembic upgrade head --sql

# Apply migrations (creates: alerts, observations, infrastructure, evidence, notifications, audit_logs, users)
alembic upgrade head

# Rollback last migration
alembic downgrade -1
```

> ⚠️ Always review generated migrations before applying them to production!

---

### 4. Redis (Optional)

Redis is used for caching hazards and crowd reports. The backend works without Redis — it just fetches from the database every time.

```bash
# Windows (via Chocolatey)
choco install redis-64

# Or use Redis Cloud free tier: https://redis.com/try-free/
# Then set REDIS_URL in backend/.env
```

---

## API Reference

Base URL: `http://localhost:8000/api/v1`

Interactive docs: `http://localhost:8000/api/v1/docs`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check (DB, PostGIS, Redis) |
| GET | `/hazards` | List hazards (filter: type, severity, status, state, confidence, radius) |
| GET | `/hazards/{id}` | Get hazard by ID |
| POST | `/hazards` | Create hazard |
| PATCH | `/hazards/{id}` | Update hazard |
| DELETE | `/hazards/{id}` | Delete hazard |
| GET | `/crowd-reports` | List crowd reports |
| GET | `/crowd-reports/{id}` | Get report by ID |
| POST | `/crowd-reports` | Submit report |
| PATCH | `/crowd-reports/{id}` | Update report |
| DELETE | `/crowd-reports/{id}` | Delete report |
| POST | `/crowd-reports/{id}/upvote` | Upvote report |
| GET | `/alerts` | List alerts |
| GET/POST/PATCH/DELETE | `/alerts/{id}` | Alert CRUD |
| GET | `/observations` | List observations |
| GET/POST/PATCH/DELETE | `/observations/{id}` | Observation CRUD |
| GET | `/infrastructure` | List infrastructure assets |
| GET/POST/PATCH/DELETE | `/infrastructure/{id}` | Infrastructure CRUD |
| GET | `/evidence` | List evidence |
| GET/POST/PATCH/DELETE | `/evidence/{id}` | Evidence CRUD |
| GET | `/notifications` | List notifications |
| GET/POST/PATCH/DELETE | `/notifications/{id}` | Notification CRUD |

### Geographic Search

```
GET /api/v1/hazards?lat=19.07&lng=72.87&radius_km=100
```

Uses PostGIS `ST_DWithin` for accurate metre-based radius queries.

---

## Backend Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI entry point, CORS, routers
│   ├── core/
│   │   ├── config.py        # pydantic-settings based config
│   │   ├── database.py      # async SQLAlchemy engine + session
│   │   ├── redis.py         # Redis client with graceful fallback
│   │   └── deps.py          # FastAPI dependency injection
│   ├── models/              # SQLAlchemy ORM models
│   │   ├── hazard.py        # → existing `hazards` table
│   │   ├── crowd_report.py  # → existing `crowd_reports` table
│   │   ├── alert.py         # new `alerts` table
│   │   ├── observation.py   # new `observations` table
│   │   ├── infrastructure.py
│   │   ├── evidence.py
│   │   ├── notification.py
│   │   ├── audit_log.py
│   │   └── user.py
│   ├── schemas/             # Pydantic v2 request/response schemas
│   ├── routers/             # FastAPI route handlers
│   └── services/            # Business logic + Redis caching
├── alembic/
│   ├── env.py               # Reads DATABASE_URL from .env
│   ├── script.py.mako
│   └── versions/
│       └── 001_initial_new_tables.py
├── alembic.ini
├── requirements.txt
└── .env.example
```

---

## Realtime Architecture Note

Supabase Realtime is **preserved** in this implementation.

**Why**: The CrowdReportsPage uses Supabase Realtime to receive live database changes (INSERT/UPDATE/DELETE). Since FastAPI writes to the **same PostgreSQL database**, Realtime events continue to fire automatically. No migration away from Realtime is needed at this stage.

**Future path**: When desired, FastAPI WebSockets + Redis Pub/Sub can replace Supabase Realtime — but only after verifying it works end-to-end.

---

## Environment Variables

### Frontend (`.env`)
| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | FastAPI base URL (default: `http://localhost:8000/api/v1`) |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase anon key (for Realtime only) |

### Backend (`backend/.env`)
| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL asyncpg URL |
| `REDIS_URL` | Redis URL (optional) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `CORS_ORIGINS` | Comma-separated allowed origins |
| `SECRET_KEY` | Internal secret for token signing |
| `HAZARD_CACHE_TTL` | Hazard cache TTL in seconds (default: 300) |
| `CROWD_REPORT_CACHE_TTL` | Crowd report cache TTL in seconds (default: 60) |
