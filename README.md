# 🔥 AgniScan — Vulnerability Scanner Platform

A production-ready web-based vulnerability scanning platform with JWT authentication,
async scan execution, and a polished dark-theme React dashboard.

---

## Tech Stack

| Layer      | Technology                                        |
|------------|---------------------------------------------------|
| Frontend   | React 18 + Vite, Tailwind CSS, Axios, React Router |
| Backend    | FastAPI, SQLAlchemy 2 (async), Pydantic v2         |
| Auth       | JWT (python-jose), bcrypt (passlib)               |
| Database   | PostgreSQL 16                                     |
| Dev Ops    | Docker + Docker Compose                           |

---

## Quick Start (Docker — recommended)

### Prerequisites
- Docker ≥ 24
- Docker Compose ≥ 2.20

### 1. Clone / copy project

```bash
# If cloning from git:
git clone <repo-url> agniscan && cd agniscan

# Or just cd into the project root:
cd agniscan
```

### 2. Start all services

```bash
docker compose up --build
```

Docker will:
1. Start PostgreSQL and wait for it to be healthy
2. Build & start the FastAPI backend (auto-creates DB tables on first boot)
3. Build & start the Vite dev server

### 3. Open the app

| Service  | URL                         |
|----------|-----------------------------|
| Frontend | http://localhost:5173        |
| Backend  | http://localhost:8000        |
| API Docs | http://localhost:8000/docs   |
| Health   | http://localhost:8000/health |

---

## Sample Test Credentials

Register a new account at http://localhost:5173/register, or use these after
running the seed command below.

```
Email:    demo@agniscan.io
Password: demo1234
```

> Registration is open — just click "Register" on the login page.

---

## Manual / Local Setup (without Docker)

### Backend

```bash
cd backend

# Create virtualenv
python -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy env
cp .env.example .env
# Edit .env → set DATABASE_URL to your local PostgreSQL instance

# Run database migrations (auto-create tables)
# Tables are created automatically on server start via SQLAlchemy.
# To use Alembic manually:
#   alembic revision --autogenerate -m "initial"
#   alembic upgrade head

# Start backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy env
cp .env.example .env

# Start dev server
npm run dev
```

---

## Project Structure

```
agniscan/
├── docker-compose.yml
├── .env.example
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── alembic/
│   │   ├── env.py
│   │   ├── script.py.mako
│   │   └── versions/
│   └── app/
│       ├── main.py              # FastAPI app + lifespan
│       ├── api/
│       │   └── routes/
│       │       ├── auth.py      # /api/v1/auth/*
│       │       └── scans.py     # /api/v1/scans/*
│       ├── core/
│       │   ├── config.py        # Settings (pydantic-settings)
│       │   ├── deps.py          # FastAPI dependencies (get_current_user)
│       │   └── security.py      # JWT + bcrypt
│       ├── db/
│       │   ├── base.py          # DeclarativeBase
│       │   └── session.py       # Async engine + get_db
│       ├── models/
│       │   ├── user.py
│       │   └── scan.py
│       ├── schemas/
│       │   ├── user.py
│       │   └── scan.py
│       └── services/
│           ├── auth.py          # User CRUD + auth logic
│           ├── scan.py          # Scan lifecycle management
│           └── scanner.py       # Scan engine (simulated; plug in real tools here)
│
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx              # Router + AuthProvider
        ├── index.css
        ├── hooks/
        │   ├── useAuth.jsx      # Auth context + provider
        │   └── useScans.js      # Scan data management
        ├── services/
        │   └── api.js           # Axios instance + all API calls
        ├── routes/
        │   └── ProtectedRoute.jsx
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   ├── DashboardPage.jsx
        │   ├── NewScanPage.jsx
        │   └── ScanDetailPage.jsx
        └── components/
            ├── layout/
            │   ├── Navbar.jsx
            │   └── AppLayout.jsx
            └── ui/
                ├── Alert.jsx
                ├── SeverityBadge.jsx
                ├── StatusBadge.jsx
                ├── Spinner.jsx
                ├── ScanCard.jsx
                ├── ScanForm.jsx
                ├── PortScanResults.jsx
                └── WebVulnResults.jsx
```

---

## API Endpoints

### Auth
| Method | Endpoint                  | Auth | Description        |
|--------|---------------------------|------|--------------------|
| POST   | /api/v1/auth/register     | ✗    | Register new user  |
| POST   | /api/v1/auth/login        | ✗    | Login → JWT token  |
| GET    | /api/v1/auth/me           | ✓    | Get current user   |

### Scans
| Method | Endpoint                  | Auth | Description               |
|--------|---------------------------|------|---------------------------|
| POST   | /api/v1/scans             | ✓    | Submit new scan            |
| GET    | /api/v1/scans             | ✓    | List all scans (paginated) |
| GET    | /api/v1/scans/{id}        | ✓    | Get scan detail + results  |

---

## Integrating Real Scanners

The scanner engine lives in `backend/app/services/scanner.py`.
Each `_run_*` method contains a comment showing the real tool command.

**Nmap integration example:**
```python
import subprocess, json

async def _run_port_scan(target: str) -> dict:
    result = subprocess.run(
        ["nmap", "-sV", "-oJ", "-", target],
        capture_output=True, text=True, timeout=300
    )
    return json.loads(result.stdout)
```

**Nikto integration example:**
```python
async def _run_web_vuln_scan(target: str) -> dict:
    result = subprocess.run(
        ["nikto", "-h", target, "-Format", "json", "-output", "/dev/stdout"],
        capture_output=True, text=True, timeout=600
    )
    return json.loads(result.stdout)
```

Install the tools in the backend Dockerfile:
```dockerfile
RUN apt-get install -y nmap nikto
```

---

## Stopping the Project

```bash
docker compose down          # Stop containers
docker compose down -v       # Stop + delete database volume
```

---

## Security Notes

- Change `SECRET_KEY` in production — use `python -c "import secrets; print(secrets.token_hex(32))"`
- Use HTTPS in production (nginx reverse proxy recommended)
- Only scan systems you own or have written permission to test
- JWT tokens expire after 60 minutes (configurable via `ACCESS_TOKEN_EXPIRE_MINUTES`)
