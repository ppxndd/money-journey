# Money Journey

A visual money journal that turns transactions into a timeline-based story of your finances.

**MVP focus:** Timeline + fast manual transaction input, with monthly reports and category breakdown on the backend.

## Stack

- **Frontend:** Next.js 16 (App Router), Tailwind CSS
- **Backend:** FastAPI, SQLAlchemy, JWT auth
- **Database:** PostgreSQL (Docker)

## Quick start

### 1. Start PostgreSQL

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 3. Frontend

```bash
cd frontend
copy .env.local.example .env.local
npm run dev
```

App: http://localhost:3000

## MVP features (Sprint 1–2)

| Feature | Status |
|---------|--------|
| Auth (register / login) | ✅ |
| Transaction CRUD | ✅ |
| Categories + subcategories (seeded) | ✅ |
| Timeline view (day / week / month) | ✅ |
| Quick-add transaction flow | ✅ |
| Monthly report API + UI | ✅ |
| Net worth API | ✅ (UI in V1.5) |

## API overview

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/register` | Create account + seed categories |
| `POST /api/auth/login` | JWT login |
| `GET /api/transactions?period=month` | Timeline data |
| `POST /api/transactions` | Add transaction |
| `GET /api/reports/monthly` | Monthly journal page |
| `GET /api/reports/category-breakdown` | Category totals |

## Roadmap

- **V1.5:** Story mode (rule-based), category charts, net worth UI
- **V2:** Flow diagram (Sankey), budget alerts, behavioral insights
- **V3:** Cashflow prediction, AI narrative layer

## Project structure

```
money-journey/
├── backend/          # FastAPI API
├── frontend/         # Next.js web app
├── docker-compose.yml
└── README.md
```
