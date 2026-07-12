<p align="center">
  <h1 align="center">🚛 TransitOps</h1>
  <p align="center"><strong>Smart Transport Operations Platform</strong></p>
  <p align="center">Full-stack fleet management system with role-based access control, real-time dashboards, trip lifecycle management, maintenance tracking, and operational analytics.</p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express" alt="Express" />
  <img src="https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma" alt="Prisma" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/TypeScript-5+-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="TailwindCSS" />
</p>

---

## ✨ Features

| Module | Description |
|---|---|
| **Dashboard** | 7 KPI cards (active vehicles, fleet utilization, etc.), recent trips table, vehicle status distribution bar chart |
| **Fleet Management** | CRUD for vehicles — registration, type, capacity, odometer, acquisition cost, status tracking; filter by type/status, search by registration number |
| **Driver Management** | CRUD for drivers — license details, safety scores (70–100), trip compliance %, status management; expired-license drivers blocked from dispatch |
| **Trip Dispatcher** | End-to-end trip lifecycle: Draft → Dispatched → Completed / Cancelled; cargo-capacity validation, auto vehicle/driver status updates on dispatch and completion |
| **Maintenance** | Service log tracking per vehicle; vehicle marked "In Shop" on active record, returned to "Available" on completion |
| **Fuel & Expenses** | Tabbed view — fuel logs (vehicle, liters, cost, date) and expenses (toll, other, maintenance costs per trip) |
| **Analytics** | 4 KPI cards (fuel efficiency, fleet utilization, operational cost, vehicle ROI) + monthly revenue bar chart + top costliest vehicles chart; PDF export |
| **Settings** | Organization profile (depot name, currency, distance unit) + read-only RBAC permission matrix |
| **Authentication** | JWT-based (access + refresh tokens), account lockout after 5 failed attempts, role-verified login |
| **RBAC** | 4 roles with granular module-level permissions (full / read / none) enforced server-side |
| **Dark Mode** | System-aware light/dark theme toggle via `next-themes`; controlled at root layout via CSS custom properties |

---

## 🔐 Role-Based Access Control

TransitOps implements **4 enterprise roles** — there is no generic "Admin" account. Each role has scoped access:

| Module | Fleet Manager | Dispatcher | Safety Officer | Financial Analyst |
|---|---|---|---|---|
| **Dashboard** | ✅ Full | ✅ Full | 👁️ Read | 👁️ Read |
| **Fleet (Vehicles)** | ✅ Full | 👁️ Read | — | 👁️ Read |
| **Drivers** | ✅ Full | — | ✅ Full | — |
| **Trips** | — | ✅ Full | 👁️ Read | — |
| **Maintenance** | ✅ Full | — | — | — |
| **Fuel & Expenses** | — | — | — | ✅ Full |
| **Analytics** | ✅ Full | — | — | ✅ Full |
| **Settings** | ✅ Full | — | — | — |

> The **Fleet Manager** is the closest to an admin — they manage vehicles, drivers, maintenance, analytics, and settings.

---

## 🏗️ Project Structure

```
TransitOps/
├── client/                          # Next.js 16 (App Router, React 19)
│   └── src/
│       ├── app/
│       │   ├── (dashboard)/         # Protected routes (8 pages)
│       │   │   ├── analytics/
│       │   │   ├── dashboard/
│       │   │   ├── drivers/
│       │   │   ├── fleet/
│       │   │   ├── fuel-expenses/
│       │   │   ├── maintenance/
│       │   │   ├── settings/
│       │   │   ├── trips/
│       │   │   └── layout.tsx       # Dashboard shell (Sidebar + TopBar)
│       │   ├── login/               # Login page (split-screen layout)
│       │   ├── layout.tsx           # Root layout (theme, auth providers)
│       │   ├── globals.css          # Design tokens, dark mode variables
│       │   └── page.tsx             # Root redirect (→ /dashboard or /login)
│       ├── components/
│       │   ├── layout/              # Sidebar, TopBar
│       │   ├── ui/                  # Modal, StatusBadge, ThemeToggle, EmptyState
│       │   └── ThemeProvider.tsx
│       ├── context/                 # AuthContext (JWT state)
│       ├── lib/                     # API client (fetch wrapper), utils
│       ├── types/                   # TypeScript interfaces & status enums
│       └── utils/                   # PDF export helper
│
├── server/                          # Express 5 (TypeScript)
│   ├── prisma/
│   │   ├── schema.prisma            # 9 models, 4 enums
│   │   ├── seed.ts                  # Demo data (4 users, 30 vehicles, 20 drivers, 40 trips, ...)
│   │   └── migrations/
│   └── src/
│       ├── controllers/             # 10 route handlers
│       ├── services/                # 8 business logic services
│       ├── routes/                  # 10 Express route files
│       ├── middleware/              # auth (JWT), rbac, validation (Zod), error handler
│       ├── validators/              # Zod request schemas
│       ├── utils/                   # JWT, password (bcrypt), Prisma client, response helpers
│       ├── app.ts                   # Express app (CORS, routes, middleware)
│       └── index.ts                 # Server entry point
│
├── .gitignore
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend Framework** | Next.js 16 (App Router) |
| **UI** | React 19, Tailwind CSS 4 |
| **Charts** | Recharts 3 |
| **State** | React Context API |
| **Forms** | React Hook Form + Zod 4 |
| **Theme** | next-themes |
| **Notifications** | Sonner |
| **Icons** | Lucide React |
| **PDF Export** | jsPDF + jspdf-autotable |
| **Backend** | Express 5 (TypeScript) |
| **ORM** | Prisma 5 |
| **Database** | PostgreSQL |
| **Auth** | JWT (jsonwebtoken) + bcryptjs |
| **Validation** | Zod 4 (server-side) |
| **Logging** | Morgan |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **PostgreSQL** ≥ 14 (running locally)
- **npm** ≥ 9

### 1. Clone

```bash
git clone https://github.com/tarun02185/TransitOps.git
cd TransitOps
```

### 2. Server Setup

```bash
cd server
npm install
```

Create `server/.env`:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/transitops?schema=public"
JWT_SECRET="your-secret-key-min-32-chars"
JWT_REFRESH_SECRET="your-refresh-secret-min-32-chars"
JWT_EXPIRES_IN="24h"
JWT_REFRESH_EXPIRES_IN="7d"
CORS_ORIGIN="http://localhost:3000"
PORT=5000
NODE_ENV="development"
```

Run migrations, generate Prisma client, and seed demo data:

```bash
npx prisma migrate dev --name init
npx prisma generate
npm run prisma:seed
```

Start the server:

```bash
npm run dev
```

> API available at `http://localhost:5000/api`

### 3. Client Setup

```bash
cd client
npm install
```

Create `client/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the client:

```bash
npm run dev
```

> App available at `http://localhost:3000`

---

## 🔑 Login Credentials

After running `npm run prisma:seed`, use these accounts:

| Role | Email | Password |
|---|---|---|
| **Fleet Manager** | `fleet@transitops.in` | `password123` |
| **Dispatcher** | `dispatch@transitops.in` | `password123` |
| **Safety Officer** | `safety@transitops.in` | `password123` |
| **Financial Analyst** | `finance@transitops.in` | `password123` |

> ⚠️ There is no separate "Admin" account. The **Fleet Manager** role has the broadest access (fleet, drivers, maintenance, analytics, settings).

> Login requires selecting the **matching role** from the dropdown — email + password + role must all match.

---

## 📡 API Endpoints

All endpoints except auth require a `Bearer` token.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Authenticate (email + password + role) |
| `POST` | `/api/auth/refresh` | Refresh access token |
| `POST` | `/api/auth/logout` | Invalidate refresh token |
| `GET` | `/api/auth/me` | Get current user profile |
| `GET` | `/api/dashboard/stats` | Dashboard KPI data |
| `GET/POST/PUT/DELETE` | `/api/vehicles` | Vehicle CRUD |
| `GET/POST/PUT/DELETE` | `/api/drivers` | Driver CRUD |
| `GET/POST/PUT/PATCH` | `/api/trips` | Trip lifecycle (dispatch, complete, cancel) |
| `GET/POST/PUT` | `/api/maintenance` | Maintenance log management |
| `GET/POST` | `/api/fuel-logs` | Fuel log entries |
| `GET/POST` | `/api/expenses` | Expense tracking |
| `GET` | `/api/analytics/summary` | Analytics KPIs |
| `GET` | `/api/analytics/revenue` | Monthly revenue data |
| `GET` | `/api/analytics/costliest` | Top costliest vehicles |
| `GET/PUT` | `/api/settings` | System settings |
| `GET` | `/api/health` | Health check |

---

## 🗃️ Database Models

| Model | Purpose |
|---|---|
| **Role** | 4 roles: `fleet_manager`, `dispatcher`, `safety_officer`, `financial_analyst` |
| **User** | Auth credentials, role FK, lockout tracking, refresh token |
| **Vehicle** | Registration, type (Van/Truck/Mini/Bus), status, capacity, odometer, region |
| **Driver** | License (LMV/HMV), expiry date, safety score, trip compliance %, status |
| **Trip** | Source/destination, cargo weight, distance, fuel, revenue, full lifecycle status |
| **MaintenanceLog** | Per-vehicle service records with cost and Active/Completed status |
| **FuelLog** | Per-trip fuel consumption with cost |
| **Expense** | Per-trip toll, other, and maintenance costs |
| **Setting** | Key-value configuration (depot name, currency, distance unit) |

---

## 🧪 Scripts

### Server (`/server`)

| Command | Description |
|---|---|
| `npm run dev` | Start with hot reload (`tsx watch`) |
| `npm run build` | Compile TypeScript |
| `npm start` | Run production build |
| `npm run prisma:migrate` | Run migrations |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:seed` | Seed demo data (30 vehicles, 20 drivers, 40 trips, ...) |
| `npm run prisma:studio` | Open Prisma Studio GUI |

### Client (`/client`)

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run lint` | Run ESLint |
