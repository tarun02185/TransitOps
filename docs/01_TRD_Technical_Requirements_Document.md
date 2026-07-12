# TransitOps — Technical Requirements Document (TRD)

---

## 1. Frontend Framework

| Aspect | Decision |
|---|---|
| **Framework** | **Next.js 14** (App Router) |
| **Language** | TypeScript (strict mode) |
| **Styling** | TailwindCSS v3 |
| **Component Library** | shadcn/ui (Radix primitives) |
| **Icons** | Lucide React |
| **Charts** | Recharts |
| **Tables** | TanStack Table v8 |
| **Forms** | React Hook Form + Zod validation |
| **State Management** | React Context + `useReducer` for auth/global state; server-state via SWR or React Query |
| **CSV Export** | `papaparse` |
| **PDF Export (Bonus)** | `@react-pdf/renderer` or `jspdf` + `html2canvas` |
| **Date Handling** | `date-fns` |
| **Notifications / Toasts** | `sonner` (shadcn-compatible) |

---

## 2. Backend Framework

| Aspect | Decision |
|---|---|
| **Runtime** | Node.js 20 LTS |
| **Framework** | **Express.js** with TypeScript |
| **API Style** | RESTful JSON API |
| **Validation** | Zod (shared schemas with frontend) |
| **ORM / Query Builder** | **Prisma ORM** |
| **Password Hashing** | `bcryptjs` |
| **Token Library** | `jsonwebtoken` |
| **CORS** | `cors` middleware |
| **Environment Config** | `dotenv` |
| **Logging** | `morgan` (HTTP) + `winston` (app) |

---

## 3. Database

| Aspect | Decision |
|---|---|
| **Type** | Relational (SQL) |
| **Provider** | **PostgreSQL (Local)** |
| **Version** | 15+ |
| **ORM** | Prisma (schema-first, migrations via `prisma migrate`) |
| **Connection** | Direct connection string via `DATABASE_URL` |
| **Seeding** | `prisma/seed.ts` with default admin user and sample data |

---

## 4. Authentication & Authorization

| Aspect | Decision |
|---|---|
| **Method** | **JWT (Email / Password)** |
| **Token Type** | Access Token (short-lived, 1h) + Refresh Token (7d, HTTP-only cookie) |
| **Password Storage** | bcrypt, cost factor 12 |
| **RBAC Model** | Role column on `users` table; middleware checks role on every protected route |
| **Account Lockout** | Lock after 5 failed login attempts (as shown in UI reference) |
| **Remember Me** | Extend refresh token to 30 days |

### 4.1 User Roles & Permissions Matrix

| Module | Fleet Manager | Dispatcher | Safety Officer | Financial Analyst |
|---|---|---|---|---|
| **Dashboard** | ✅ Full | ✅ Full | ✅ View | ✅ View |
| **Fleet (Vehicles)** | ✅ Full CRUD | 👁️ View Only | — No Access | 👁️ View Only |
| **Drivers** | ✅ Full CRUD | — No Access | ✅ Full CRUD | — No Access |
| **Trips** | — No Access | ✅ Full CRUD | 👁️ View Only | — No Access |
| **Maintenance** | ✅ Full CRUD | — No Access | — No Access | — No Access |
| **Fuel & Expenses** | — No Access | — No Access | — No Access | ✅ Full CRUD |
| **Analytics** | ✅ Full | — No Access | — No Access | ✅ Full |
| **Settings & RBAC** | ✅ Full (Admin) | — No Access | — No Access | — No Access |

> **Note**: The Fleet Manager acts as the de-facto admin role and has access to Settings & RBAC management.

---

## 5. Third-Party APIs & Services

| Service | Purpose | Required? |
|---|---|---|
| **PostgreSQL** | Primary database | ✅ Yes |
| **Recharts** | Dashboard & analytics charts | ✅ Yes |
| **Papaparse** | CSV export for reports | ✅ Yes |
| **jsPDF** (Bonus) | PDF export for reports | ⭐ Bonus |
| **Nodemailer / Resend** (Bonus) | Email reminders for expiring licenses | ⭐ Bonus |
| **Cloudinary / local uploads** (Bonus) | Vehicle document management | ⭐ Bonus |

> No external paid APIs are required for core functionality.

---

## 6. Folder Structure & Naming Conventions

```
TransitOps/
├── client/                          # Next.js 14 frontend
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx           # Sidebar + TopBar shell
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx
│   │   │   ├── fleet/
│   │   │   │   └── page.tsx
│   │   │   ├── drivers/
│   │   │   │   └── page.tsx
│   │   │   ├── trips/
│   │   │   │   └── page.tsx
│   │   │   ├── maintenance/
│   │   │   │   └── page.tsx
│   │   │   ├── fuel-expenses/
│   │   │   │   └── page.tsx
│   │   │   ├── analytics/
│   │   │   │   └── page.tsx
│   │   │   └── settings/
│   │   │       └── page.tsx
│   │   ├── layout.tsx               # Root layout
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                      # shadcn/ui primitives
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── TopBar.tsx
│   │   │   └── PageHeader.tsx
│   │   ├── dashboard/
│   │   │   ├── KpiCard.tsx
│   │   │   ├── RecentTrips.tsx
│   │   │   └── VehicleStatusChart.tsx
│   │   ├── fleet/
│   │   │   ├── VehicleTable.tsx
│   │   │   └── VehicleForm.tsx
│   │   ├── drivers/
│   │   │   ├── DriverTable.tsx
│   │   │   └── DriverForm.tsx
│   │   ├── trips/
│   │   │   ├── TripForm.tsx
│   │   │   ├── TripLifecycle.tsx
│   │   │   └── LiveBoard.tsx
│   │   ├── maintenance/
│   │   │   ├── MaintenanceForm.tsx
│   │   │   └── ServiceLog.tsx
│   │   ├── fuel-expenses/
│   │   │   ├── FuelLogTable.tsx
│   │   │   ├── ExpenseTable.tsx
│   │   │   └── FuelLogForm.tsx
│   │   ├── analytics/
│   │   │   ├── KpiCards.tsx
│   │   │   ├── RevenueChart.tsx
│   │   │   └── CostliestVehicles.tsx
│   │   └── settings/
│   │       ├── GeneralSettings.tsx
│   │       └── RbacMatrix.tsx
│   ├── lib/
│   │   ├── api.ts                   # Axios / fetch wrapper
│   │   ├── auth.ts                  # Token helpers
│   │   ├── constants.ts
│   │   └── utils.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useVehicles.ts
│   │   ├── useDrivers.ts
│   │   └── useTrips.ts
│   ├── types/
│   │   └── index.ts                 # Shared TypeScript interfaces
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── public/
│   │   └── logo.svg
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── server/                          # Express backend
│   ├── src/
│   │   ├── index.ts                 # Entry point
│   │   ├── app.ts                   # Express app setup
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── vehicle.routes.ts
│   │   │   ├── driver.routes.ts
│   │   │   ├── trip.routes.ts
│   │   │   ├── maintenance.routes.ts
│   │   │   ├── fuel.routes.ts
│   │   │   ├── expense.routes.ts
│   │   │   ├── analytics.routes.ts
│   │   │   └── settings.routes.ts
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts
│   │   │   ├── vehicle.controller.ts
│   │   │   ├── driver.controller.ts
│   │   │   ├── trip.controller.ts
│   │   │   ├── maintenance.controller.ts
│   │   │   ├── fuel.controller.ts
│   │   │   ├── expense.controller.ts
│   │   │   ├── analytics.controller.ts
│   │   │   └── settings.controller.ts
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts    # JWT verification
│   │   │   ├── rbac.middleware.ts    # Role-based guard
│   │   │   ├── validate.middleware.ts
│   │   │   └── error.middleware.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── vehicle.service.ts
│   │   │   ├── driver.service.ts
│   │   │   ├── trip.service.ts
│   │   │   ├── maintenance.service.ts
│   │   │   ├── fuel.service.ts
│   │   │   ├── expense.service.ts
│   │   │   └── analytics.service.ts
│   │   ├── validators/
│   │   │   ├── auth.validator.ts
│   │   │   ├── vehicle.validator.ts
│   │   │   ├── driver.validator.ts
│   │   │   └── trip.validator.ts
│   │   └── utils/
│   │       ├── jwt.ts
│   │       ├── password.ts
│   │       └── response.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── migrations/
│   ├── tsconfig.json
│   └── package.json
│
├── docs/                            # Documentation
├── .env.example
├── .gitignore
├── README.md
└── docker-compose.yml               # PostgreSQL service (optional)
```

### Naming Conventions

| Category | Convention | Example |
|---|---|---|
| Files (components) | PascalCase | `VehicleTable.tsx` |
| Files (utilities) | camelCase | `auth.service.ts` |
| Directories | kebab-case | `fuel-expenses/` |
| Database tables | snake_case (plural) | `fuel_logs` |
| API routes | kebab-case | `/api/fuel-logs` |
| Environment vars | UPPER_SNAKE_CASE | `DATABASE_URL` |
| CSS classes | Tailwind utilities | `bg-amber-500` |
| TypeScript interfaces | PascalCase, prefixed with `I` or plain | `Vehicle`, `ITrip` |

---

## 7. Environment Variables

### Server `.env`

```env
# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/transitops

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=your-refresh-secret-key-min-32-chars
JWT_REFRESH_EXPIRES_IN=7d

# Server
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# Lockout
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_DURATION_MINUTES=15

# Optional — Bonus Features
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
CLOUDINARY_URL=
```

### Client `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=TransitOps
```

---

## 8. Hard Technical Constraints & Preferences

| Constraint | Detail |
|---|---|
| **Time Limit** | 6-hour hackathon — prioritize core features, defer bonus |
| **Database** | PostgreSQL (local install), no cloud DB |
| **Auth** | JWT only — no OAuth, no Supabase Auth, no Clerk |
| **No External Auth Providers** | Email/Password + RBAC only |
| **Component Library** | Must use shadcn/ui for consistency with UI wireframes |
| **Monorepo** | Separate `client/` and `server/` directories in one repo |
| **API Format** | JSON REST — no GraphQL |
| **Status Enums** | Vehicle: `Available`, `On Trip`, `In Shop`, `Retired` |
| | Driver: `Available`, `On Trip`, `Off Duty`, `Suspended` |
| | Trip: `Draft`, `Dispatched`, `Completed`, `Cancelled` |
| | Maintenance: `Active`, `Completed` |
| **Business Rules** | All mandatory business rules from PS must be enforced server-side; client-side validation is supplementary |
| **Responsive** | Must work on desktop (1280px+) and tablet (768px+); mobile is nice-to-have |
| **Dark Mode** | Bonus feature — implement via Tailwind `dark:` classes and `next-themes` |
| **Seed Data** | Provide a seed script with 1 user per role, 5+ vehicles, 4+ drivers, 3+ trips |
