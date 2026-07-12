# TransitOps — Implementation Plan (Step-by-Step Build Sequence)

**Total Time Budget: 6 Hours**

---

## Phase 1: Project Scaffolding & Environment Setup (30 min)

**Goal**: Get both frontend and backend projects running locally with the database connected.

### Tasks

| # | Task | Details |
|---|---|---|
| 1.1 | Create repo structure | Root `TransitOps/` with `client/` and `server/` directories |
| 1.2 | Initialize Next.js frontend | `npx -y create-next-app@latest ./client --typescript --tailwind --eslint --app --src-dir --no-import-alias` |
| 1.3 | Install frontend dependencies | `shadcn/ui`, `lucide-react`, `recharts`, `react-hook-form`, `zod`, `@hookform/resolvers`, `sonner`, `date-fns`, `papaparse`, `axios` |
| 1.4 | Initialize Express backend | `npm init -y` in `server/`, install `express`, `typescript`, `prisma`, `@prisma/client`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`, `zod`, `morgan`, `ts-node-dev` |
| 1.5 | Initialize Prisma | `npx prisma init` — configure `DATABASE_URL` for local PostgreSQL |
| 1.6 | Create PostgreSQL database | `createdb transitops` or via pgAdmin |
| 1.7 | Create `.env` files | Server `.env` and client `.env.local` per TRD spec |
| 1.8 | Create folder structure | Match the folder structure from TRD exactly |
| 1.9 | Verify both apps start | `npm run dev` for client (port 3000), `npm run dev` for server (port 5000) |
| 1.10 | Initialize shadcn/ui | `npx shadcn@latest init` + install core components: `button`, `input`, `dialog`, `select`, `table`, `badge`, `card`, `dropdown-menu`, `separator`, `skeleton`, `toast` |

### Done Criteria

- [x] `client/` runs on `localhost:3000` showing Next.js default page
- [x] `server/` runs on `localhost:5000` returning `{ status: "ok" }` at `/api/health`
- [x] Prisma connects to local PostgreSQL successfully
- [x] All dependencies installed without errors
- [x] Folder structure matches TRD specification

---

## Phase 2: Database Schema & Migrations (30 min)

**Goal**: Define all database tables, run migrations, and seed initial data.

### Tasks

| # | Task | Details |
|---|---|---|
| 2.1 | Write Prisma schema | Define all 9 models: `Role`, `User`, `Vehicle`, `Driver`, `Trip`, `MaintenanceLog`, `FuelLog`, `Expense`, `Setting` |
| 2.2 | Define relations | `User → Role`, `Trip → Vehicle + Driver`, `MaintenanceLog → Vehicle`, `FuelLog → Vehicle + Trip`, `Expense → Vehicle + Trip` |
| 2.3 | Add constraints | Unique on `registration_number`, `email`, `license_number`, `trip_code`; CHECK constraints via Zod (Prisma doesn't support CHECK natively) |
| 2.4 | Add enums | Vehicle status, Driver status, Trip status, Maintenance status |
| 2.5 | Run initial migration | `npx prisma migrate dev --name init` |
| 2.6 | Write seed script | `prisma/seed.ts` — create 4 roles, 4 users (one per role), 5 vehicles, 4 drivers, 3 trips, 2 maintenance records, 3 fuel logs, 2 expenses, 3 settings |
| 2.7 | Run seed | `npx prisma db seed` |
| 2.8 | Verify in Prisma Studio | `npx prisma studio` — check all tables have data |

### Done Criteria

- [x] All 9 tables created in PostgreSQL with correct columns and types
- [x] Foreign key relationships enforce referential integrity
- [x] Seed data populates correctly — at least 1 user per role
- [x] `npx prisma studio` shows all tables and data
- [x] No migration errors

---

## Phase 3: Authentication Flow (45 min)

**Goal**: Implement login, JWT tokens, RBAC middleware, and auth context on the frontend.

### Tasks

| # | Task | Details |
|---|---|---|
| 3.1 | Create auth routes | `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me` |
| 3.2 | Implement login logic | Validate email/password, check role, hash comparison, failed attempt counting, account lockout (5 attempts → 15 min lock) |
| 3.3 | Implement JWT issuance | Access token (1h), refresh token (7d) — refresh token stored as hashed value in DB |
| 3.4 | Create auth middleware | `auth.middleware.ts` — verify JWT from `Authorization: Bearer <token>` header |
| 3.5 | Create RBAC middleware | `rbac.middleware.ts` — check role permissions against the permission matrix |
| 3.6 | Create error middleware | Global error handler with consistent JSON error format |
| 3.7 | Build login page UI | Split-screen layout: dark branded panel (left) + login form (right) |
| 3.8 | Implement login form | Email, password, role dropdown, remember me, form validation with Zod |
| 3.9 | Create AuthContext | Store user, role, tokens; provide `login()`, `logout()`, `isAuthenticated` |
| 3.10 | Implement route protection | Next.js middleware or client-side redirect for unauthenticated users |
| 3.11 | Build dashboard shell | Sidebar + TopBar layout wrapping all authenticated pages |
| 3.12 | Implement RBAC sidebar filtering | Hide/show nav items based on user role |

### Done Criteria

- [x] Login with valid credentials returns JWT and redirects to dashboard
- [x] Invalid credentials show error message
- [x] Account locks after 5 failed attempts
- [x] Protected routes redirect to login when unauthenticated
- [x] Sidebar shows only role-permitted navigation items
- [x] Refresh token works to extend session
- [x] Logout clears tokens and redirects to login

---

## Phase 4: Core Features (3 hours)

**Goal**: Build all CRUD modules, business rule enforcement, and automatic status transitions.

### Phase 4A: Dashboard (25 min)

| # | Task | Details |
|---|---|---|
| 4A.1 | Create dashboard API | `GET /api/dashboard` — aggregate KPIs from vehicles, drivers, trips |
| 4A.2 | Build KPI cards component | 7 cards: Active Vehicles, Available Vehicles, Vehicles in Maintenance, Active Trips, Pending Trips, Drivers On Duty, Fleet Utilization % |
| 4A.3 | Build filter bar | Vehicle Type, Status, Region dropdowns |
| 4A.4 | Build Recent Trips table | Columns: Trip ID, Vehicle, Driver, Status, ETA |
| 4A.5 | Build Vehicle Status chart | Horizontal bar chart showing Available/On Trip/In Shop/Retired distribution |

**Done**: Dashboard loads with live KPIs, filters work, recent trips show, chart renders.

---

### Phase 4B: Vehicle Registry — Fleet (25 min)

| # | Task | Details |
|---|---|---|
| 4B.1 | Create vehicle CRUD API | `GET`, `POST`, `PUT`, `DELETE` at `/api/vehicles` |
| 4B.2 | Implement unique registration validation | Server-side check + DB unique constraint |
| 4B.3 | Build vehicle table | Columns: Reg. No., Name/Model, Type, Capacity, Odometer, Acq. Cost, Status |
| 4B.4 | Build filter bar | Type dropdown, Status dropdown, Reg. number search |
| 4B.5 | Build Add/Edit Vehicle modal | Form with all fields, Zod validation |
| 4B.6 | Build Delete confirmation dialog | "Are you sure?" confirmation |
| 4B.7 | Implement status badge component | Color-coded pill badges for each status |

**Done**: Full CRUD works, filters work, unique registration enforced, status badges display correctly.

---

### Phase 4C: Driver Management (25 min)

| # | Task | Details |
|---|---|---|
| 4C.1 | Create driver CRUD API | `GET`, `POST`, `PUT`, `DELETE` at `/api/drivers` |
| 4C.2 | Implement license uniqueness validation | Server-side check |
| 4C.3 | Build driver table | Columns: Name, License No., Category, Expiry, Contact, Trip Compliance %, Safety Score, Status |
| 4C.4 | Build status toggle filters | Clickable filter buttons: Available, On Trip, Off Duty, Suspended |
| 4C.5 | Build Add/Edit Driver modal | Form with all fields, expiry date validation |
| 4C.6 | Highlight expired licenses | Visual indicator (red text, warning icon) for expired license dates |

**Done**: Full CRUD works, status filters work, expired licenses highlighted, safety scores display.

---

### Phase 4D: Trip Management (35 min)

| # | Task | Details |
|---|---|---|
| 4D.1 | Create trip API | `POST /api/trips` (create), `POST /api/trips/:id/dispatch`, `POST /api/trips/:id/complete`, `POST /api/trips/:id/cancel` |
| 4D.2 | Implement dispatch validation | Check: vehicle available, driver available, license not expired, driver not suspended, cargo ≤ capacity |
| 4D.3 | Implement auto status transitions | Dispatch → vehicle/driver to "On Trip"; Complete → both to "Available"; Cancel → both to "Available" |
| 4D.4 | Build trip lifecycle stepper | Visual progress: Draft → Dispatched → Completed / Cancelled |
| 4D.5 | Build Create Trip form | Source, Destination, Vehicle (available only), Driver (available only), Cargo Weight, Planned Distance |
| 4D.6 | Build capacity validation card | Real-time display: Vehicle Capacity vs Cargo Weight, error if exceeded |
| 4D.7 | Build Live Board | Card-based view of all trips with status, route, vehicle/driver info |
| 4D.8 | Build trip completion dialog | Enter final odometer + fuel consumed fields |
| 4D.9 | Build trip cancellation dialog | Confirmation with status restoration message |
| 4D.10 | Auto-generate trip codes | Server generates sequential codes: TR001, TR002, ... |

**Done**: Full trip lifecycle works, all business rules enforced, live board updates, status transitions automatic.

---

### Phase 4E: Maintenance (20 min)

| # | Task | Details |
|---|---|---|
| 4E.1 | Create maintenance API | `GET`, `POST`, `PUT` at `/api/maintenance` |
| 4E.2 | Implement status transition | Creating active record → vehicle status = "In Shop"; Completing → vehicle status = "Available" (unless retired) |
| 4E.3 | Block maintenance for On Trip vehicles | Validate vehicle is not currently on a trip |
| 4E.4 | Build Log Service Record form | Vehicle dropdown, Service Type, Cost, Date, Status |
| 4E.5 | Build Service Log table | Columns: Vehicle, Service Type, Cost, Status |
| 4E.6 | Show state transition diagram | Visual note showing Available ↔ In Shop flow |

**Done**: Creating maintenance record changes vehicle to "In Shop", completing restores to "Available", service log populates.

---

### Phase 4F: Fuel & Expense Management (20 min)

| # | Task | Details |
|---|---|---|
| 4F.1 | Create fuel log API | `GET`, `POST` at `/api/fuel-logs` |
| 4F.2 | Create expense API | `GET`, `POST` at `/api/expenses` |
| 4F.3 | Implement total operational cost | Auto-compute: `Total = Sum(Fuel Costs) + Sum(Maintenance Costs)` |
| 4F.4 | Build Fuel Logs table | Columns: Vehicle, Date, Liters, Fuel Cost |
| 4F.5 | Build Other Expenses table | Columns: Trip, Vehicle, Toll, Other, Maint/Licenses, Total, Status |
| 4F.6 | Build Log Fuel modal | Vehicle dropdown, Liters, Cost, Date |
| 4F.7 | Build Add Expense modal | Trip dropdown, Vehicle, Toll, Other, Description |
| 4F.8 | Display total cost row | Auto-calculated total operational cost at bottom |

**Done**: Fuel logs and expenses CRUD works, total auto-calculated, linked to vehicles and trips.

---

### Phase 4G: Reports & Analytics (15 min)

| # | Task | Details |
|---|---|---|
| 4G.1 | Create analytics API | `GET /api/analytics/summary`, `/revenue-chart`, `/costliest-vehicles` |
| 4G.2 | Compute KPIs | Fuel Efficiency (km/l), Fleet Utilization (%), Operational Cost (₹), Vehicle ROI (%) |
| 4G.3 | Build KPI summary cards | 4 cards with colored top borders |
| 4G.4 | Build Monthly Revenue chart | Bar chart using Recharts |
| 4G.5 | Build Top Costliest Vehicles chart | Horizontal bar chart using Recharts |
| 4G.6 | Implement CSV export | Download KPI + breakdown data as CSV |

**Done**: Analytics page shows accurate KPIs, charts render, CSV export downloads.

---

### Phase 4H: Settings & RBAC (15 min)

| # | Task | Details |
|---|---|---|
| 4H.1 | Create settings API | `GET`, `PUT` at `/api/settings` |
| 4H.2 | Build General Settings form | Depot Name, Currency, Distance Unit with Save button |
| 4H.3 | Build RBAC Matrix display | Read-only table showing Role × Module permissions |
| 4H.4 | Restrict to Fleet Manager only | RBAC middleware ensures only fleet_manager role accesses settings |

**Done**: Settings save successfully, RBAC matrix displays, only Fleet Manager can access.

---

## Phase 5: UI Polish & Responsive Design (30 min)

**Goal**: Apply final visual polish, ensure responsive behavior, and implement micro-animations.

### Tasks

| # | Task | Details |
|---|---|---|
| 5.1 | Apply color palette globally | Verify all colors match the Design Brief's token table |
| 5.2 | Implement loading skeletons | Add skeleton states to all tables, KPI cards, and charts |
| 5.3 | Implement empty states | Add empty state illustrations/messages to all table views |
| 5.4 | Add toast notifications | Success/error toasts for all CRUD operations |
| 5.5 | Add micro-animations | Button hover, modal open/close, page transitions, KPI count-up |
| 5.6 | Responsive sidebar | Collapsible on tablet, hamburger on mobile |
| 5.7 | Responsive tables | Horizontal scroll on smaller screens |
| 5.8 | Responsive two-column layouts | Stack vertically on mobile |
| 5.9 | Test all pages at 1280px, 768px, 375px | Fix any overflow or layout issues |
| 5.10 | Consistent typography | Verify font sizes, weights match Design Brief type scale |

### Done Criteria

- [x] No visual inconsistencies across pages
- [x] All loading, empty, and error states implemented
- [x] Toast notifications work on every CRUD action
- [x] Responsive at desktop, tablet, and mobile breakpoints
- [x] Smooth transitions and animations throughout

---

## Phase 6: Testing, Error Handling & Edge Cases (30 min)

**Goal**: Verify all business rules, handle edge cases, and ensure robustness.

### Tasks

| # | Task | Details |
|---|---|---|
| 6.1 | Test business rule: unique registration | Try duplicate reg. number → expect rejection |
| 6.2 | Test business rule: retired/in-shop exclusion | Verify retired and in-shop vehicles don't appear in trip form dropdown |
| 6.3 | Test business rule: expired license | Verify expired-license drivers don't appear in trip form dropdown |
| 6.4 | Test business rule: suspended driver | Verify suspended drivers blocked from assignment |
| 6.5 | Test business rule: on-trip exclusion | Verify on-trip vehicles/drivers blocked from new trips |
| 6.6 | Test business rule: cargo capacity | Enter cargo > capacity → verify dispatch blocked with error |
| 6.7 | Test business rule: dispatch status change | Dispatch trip → verify vehicle & driver both become "On Trip" |
| 6.8 | Test business rule: complete status change | Complete trip → verify vehicle & driver both become "Available" |
| 6.9 | Test business rule: cancel status change | Cancel trip → verify vehicle & driver restored to "Available" |
| 6.10 | Test business rule: maintenance In Shop | Create active maintenance → verify vehicle becomes "In Shop" |
| 6.11 | Test business rule: maintenance complete | Complete maintenance → verify vehicle becomes "Available" |
| 6.12 | Test RBAC per role | Login as each role → verify only permitted pages/actions accessible |
| 6.13 | Test login lockout | 5 failed logins → verify account locks |
| 6.14 | Test token refresh | Let access token expire → verify refresh works |
| 6.15 | Add server-side error handling | Global error handler returns consistent format: `{ success: false, message, errors }` |
| 6.16 | Add client-side error boundaries | Catch rendering errors gracefully |
| 6.17 | Add 404 page | Custom "Page not found" |
| 6.18 | Add form validation errors | All forms show inline field-level errors |

### Done Criteria

- [x] All 11 mandatory business rules pass
- [x] All 4 roles tested and RBAC enforced
- [x] Login lockout works correctly
- [x] No unhandled exceptions on server or client
- [x] Error states display user-friendly messages

---

## Phase 7: Final Review, Documentation & Deployment Readiness (15 min)

**Goal**: Prepare the project for submission / demo.

### Tasks

| # | Task | Details |
|---|---|---|
| 7.1 | Write README.md | Project description, tech stack, setup instructions, seed data, default credentials |
| 7.2 | Create `.env.example` | Document all required env vars without secrets |
| 7.3 | Verify seed script works from scratch | `npx prisma migrate reset` + `npx prisma db seed` → fresh setup |
| 7.4 | Clean up console logs | Remove all `console.log` debug statements |
| 7.5 | Test full flow end-to-end | Login → Dashboard → Create vehicle → Create driver → Create trip → Dispatch → Complete → Check analytics |
| 7.6 | Take screenshots / record demo | Document the working application |
| 7.7 | Git commit with clean history | Squash/organize commits logically |

### Done Criteria

- [x] README has clear setup instructions that work from a clean clone
- [x] `npm install` + `prisma migrate` + `prisma db seed` + `npm run dev` starts the full app
- [x] End-to-end flow works without errors
- [x] No debug logs or console errors in production
- [x] Project is ready for hackathon submission / demo

---

## Time Budget Summary

| Phase | Duration | Cumulative |
|---|---|---|
| Phase 1: Setup | 30 min | 0:30 |
| Phase 2: Database | 30 min | 1:00 |
| Phase 3: Auth | 45 min | 1:45 |
| Phase 4: Core Features | 3 hr | 4:45 |
| Phase 5: UI Polish | 30 min | 5:15 |
| Phase 6: Testing | 30 min | 5:45 |
| Phase 7: Final Review | 15 min | **6:00** |

> **Buffer strategy**: If running behind, Phase 5 (polish) and Phase 6 (testing) can be compressed. Phase 4G (analytics) and 4H (settings) are lower priority and can be simplified. Never skip Phase 4D (trips) — it contains the most critical business rules.

---

## Priority Order (If Time-Constrained)

| Priority | Feature | Reason |
|---|---|---|
| 🔴 P0 | Auth + Login + RBAC | Gate for everything |
| 🔴 P0 | Vehicle CRUD | Foundation entity |
| 🔴 P0 | Driver CRUD | Foundation entity |
| 🔴 P0 | Trip Management + Business Rules | Core differentiator — most complex |
| 🟡 P1 | Dashboard with KPIs | Demo impact |
| 🟡 P1 | Maintenance workflow | Status transition showcase |
| 🟡 P1 | Fuel & Expenses | Data completeness |
| 🟢 P2 | Analytics & Charts | Visual wow factor |
| 🟢 P2 | Settings & RBAC page | Admin utility |
| ⚪ P3 | Dark mode, PDF export, email reminders | Bonus only if ahead of schedule |
