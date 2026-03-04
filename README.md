# 🌙 Sabr Foundation — Full Stack Donation Management System

A production-ready, full-stack web application for managing donations, members, welfare activities, and financial reporting for **Sabr Foundation** — a community charity organization.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + React Router + TanStack Query |
| **Charts** | Recharts |
| **Backend** | Node.js + Express.js |
| **Database** | PostgreSQL 16 |
| **Containerization** | Docker + Docker Compose |
| **Reverse Proxy** | Nginx |
| **Logging** | Winston |

---

## 📁 Project Structure

```
sabr-foundation/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # PostgreSQL pool config
│   │   ├── middleware/
│   │   │   └── errorHandler.js      # Global error handling
│   │   ├── migrations/
│   │   │   ├── schema.sql           # DB schema with triggers
│   │   │   ├── run.js               # Migration runner
│   │   │   └── seed.js              # Seed with real Excel data
│   │   ├── routes/
│   │   │   ├── members.js           # CRUD for members
│   │   │   ├── donations.js         # Donations management
│   │   │   ├── welfare.js           # Welfare activities
│   │   │   └── dashboard.js         # Analytics endpoints
│   │   ├── utils/
│   │   │   └── logger.js            # Winston logger
│   │   └── index.js                 # Express app entry point
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Sidebar.js           # Navigation sidebar
│   │   ├── context/
│   │   │   └── AppContext.js        # Global state (year/month)
│   │   ├── pages/
│   │   │   ├── Dashboard.js         # Overview + charts
│   │   │   ├── Members.js           # Member management
│   │   │   ├── Donations.js         # Monthly collection sheet
│   │   │   ├── Rankings.js          # Donor leaderboard
│   │   │   └── Welfare.js           # Welfare activity log
│   │   ├── utils/
│   │   │   └── api.js               # Axios API client
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css                # Design system (CSS variables)
│   ├── public/
│   │   └── index.html
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
└── docker-compose.yml
```

---

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone / place project
cd sabr-foundation

# Copy env and configure
cp backend/.env.example backend/.env

# Start all services
docker compose up --build -d

# Seed the database with real data from Excel
docker compose exec backend node src/migrations/seed.js
```

App will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/health

---

### Option 2: Local Development

#### Prerequisites
- Node.js 18+
- PostgreSQL 16
- npm or yarn

#### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials

npm install

# Create database
psql -U postgres -c "CREATE DATABASE sabr_foundation;"

# Run migrations
npm run migrate

# Seed with data
npm run seed

# Start dev server
npm run dev
```

Backend runs on: http://localhost:5000

#### Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on: http://localhost:3000

---

## 📊 Database Schema

### `members`
```sql
id          SERIAL PRIMARY KEY
name        VARCHAR(255) NOT NULL
phone       VARCHAR(50)
email       VARCHAR(255)
is_active   BOOLEAN DEFAULT TRUE
created_at  TIMESTAMPTZ
updated_at  TIMESTAMPTZ
```

### `donations`
```sql
id          SERIAL PRIMARY KEY
member_id   INTEGER REFERENCES members(id)
month       INTEGER (1-12)
year        INTEGER
amount      NUMERIC(10,2)
status      VARCHAR -- 'paid' | 'pending' | 'partial'
paid_at     TIMESTAMPTZ
notes       TEXT
-- UNIQUE constraint: (member_id, month, year)
```

### `welfare_activities`
```sql
id              SERIAL PRIMARY KEY
description     TEXT
activity_date   DATE
amount          NUMERIC(10,2)
status          VARCHAR -- 'DONE' | 'PENDING' | 'CANCELLED'
beneficiary     TEXT
```

### `financial_summary`
```sql
id                SERIAL PRIMARY KEY
year              INTEGER UNIQUE
total_collection  NUMERIC(10,2)
donated_amount    NUMERIC(10,2)
bank_charges      NUMERIC(10,2)
remaining_amount  GENERATED COLUMN (computed automatically)
```

---

## 🔌 API Reference

### Members
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/members` | List all members (supports `?search=`) |
| GET | `/api/members/:id` | Get member + donation history |
| POST | `/api/members` | Create member |
| PUT | `/api/members/:id` | Update member |
| DELETE | `/api/members/:id` | Delete member |

### Donations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/donations` | List with filters (`?month=&year=&status=`) |
| GET | `/api/donations/monthly/:year/:month` | Monthly collection sheet |
| GET | `/api/donations/rankings/:year` | Ranked donor list |
| POST | `/api/donations` | Create/upsert donation entry |
| PUT | `/api/donations/:id` | Update donation record |

### Welfare
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/welfare` | List activities (`?year=&status=`) |
| POST | `/api/welfare` | Add welfare activity |
| PUT | `/api/welfare/:id` | Update activity |
| DELETE | `/api/welfare/:id` | Delete activity |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/summary?year=` | Full overview + monthly totals |
| GET | `/api/dashboard/donor-activity?year=` | Per-member activity grid |
| GET | `/api/dashboard/financial?year=` | Financial summary |
| PUT | `/api/dashboard/financial/:year` | Update financial figures |

---

## 🔒 Security Features

- **Helmet.js** — HTTP security headers
- **CORS** — Configured origin whitelist
- **Rate Limiting** — 200 req/15min per IP
- **Input Validation** — express-validator on all endpoints
- **Parameterized Queries** — SQL injection prevention
- **Error Sanitization** — Stack traces hidden in production
- **Connection Pool** — Max 20 DB connections with timeout guards

## ⚡ Performance Features

- **Response Compression** — gzip via compression middleware
- **DB Connection Pool** — pg Pool with idle timeout
- **React Query** — Smart caching + background refetch
- **Nginx Static Serving** — Immutable cache headers for assets
- **PostgreSQL Indexes** — On member_id, year/month, status

## 🩹 Fault Tolerance

- **Graceful Shutdown** — SIGTERM/SIGINT handlers drain connections
- **DB Reconnect** — Pool auto-reconnects on lost connections
- **Async Error Wrapper** — All routes wrapped to catch unhandled rejections
- **Docker Health Checks** — Postgres health gate before backend starts
- **Unhandled Rejection Handler** — Logs and gracefully shuts down

---

## 📱 Features Overview

| Page | Features |
|------|----------|
| **Dashboard** | Monthly bar chart, pie allocation chart, trend line, 5 KPI cards |
| **Members** | Add/edit/delete, search, toggle active status, donation totals per member |
| **Donations** | Monthly collection sheet, inline edit amounts, filter by year/month, add entries |
| **Rankings** | Live leaderboard sorted by total donations, horizontal bar chart of top 10 |
| **Welfare** | Activity cards with Urdu descriptions, CRUD, disbursement totals |

---

## 🌐 Environment Variables

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=sabr_foundation
DB_USER=postgres
DB_PASSWORD=yourpassword

CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=200
```

---

*Built with purpose — Sabr Foundation 🌙*
