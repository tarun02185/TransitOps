# TransitOps — App Flow (Navigation & User Journey Map)

---

## 1. Screen / Page Inventory

| # | Route | Page Name | Description |
|---|---|---|---|
| 0 | `/login` | **Authentication** | Email/password login with role selector, remember me, error states, account lockout |
| 1 | `/dashboard` | **Dashboard** | KPI cards, filters, recent trips table, vehicle status distribution chart |
| 2 | `/fleet` | **Vehicle Registry (Fleet)** | Master vehicle table with CRUD, filters by type/status, search by reg. number |
| 3 | `/drivers` | **Drivers & Safety Profiles** | Driver table with CRUD, status toggle filters, safety scores, license tracking |
| 4 | `/trips` | **Trip Dispatcher** | Trip creation form (left), live trip board (right), lifecycle stepper, validation |
| 5 | `/maintenance` | **Maintenance** | Log service record form (left), service log table (right), status transitions |
| 6 | `/fuel-expenses` | **Fuel & Expense Management** | Fuel logs table, other expenses table, total operational cost auto-calculation |
| 7 | `/analytics` | **Reports & Analytics** | KPI summary cards, monthly revenue bar chart, costliest vehicles chart, CSV/PDF export |
| 8 | `/settings` | **Settings & RBAC** | General config (depot name, currency, distance unit), RBAC permission matrix display |

---

## 2. Navigation Structure

### 2.1 Sidebar (Persistent Left Navigation)

The sidebar is a **fixed vertical navigation panel** visible on all authenticated pages.

```
┌──────────────────┐
│   TransitOps     │  ← Brand logo + name
│                  │
│  ■ Dashboard     │  ← /dashboard
│  ■ Fleet         │  ← /fleet
│  ■ Drivers       │  ← /drivers
│  ■ Trips         │  ← /trips
│  ■ Maintenance   │  ← /maintenance
│  ■ Fuel & Expenses│ ← /fuel-expenses
│  ■ Analytics     │  ← /analytics
│  ■ Settings      │  ← /settings
│                  │
└──────────────────┘
```

- **Active state**: Highlighted with an amber/orange left border + background tint
- **Collapsed**: On tablet widths (768–1024px), sidebar collapses to icon-only mode
- **Hidden on mobile**: Becomes a hamburger menu / slide-over drawer

### 2.2 Top Bar (Persistent Header)

```
┌─────────────────────────────────────────────────────────────┐
│  [Search...]                                [User Name] [Role Badge] [Avatar] │
└─────────────────────────────────────────────────────────────┘
```

- **Global search**: Searches across vehicles, drivers, trips
- **User display**: Shows authenticated user's name + role badge
- **Avatar**: User initials avatar (circular)

### 2.3 RBAC-Filtered Navigation

Sidebar items are conditionally shown based on the logged-in user's role:

| Sidebar Item | Fleet Manager | Dispatcher | Safety Officer | Financial Analyst |
|---|---|---|---|---|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Fleet | ✅ | 👁️ (View Only) | ❌ | 👁️ (View Only) |
| Drivers | ✅ | ❌ | ✅ | ❌ |
| Trips | ❌ | ✅ | 👁️ (View Only) | ❌ |
| Maintenance | ✅ | ❌ | ❌ | ❌ |
| Fuel & Expenses | ❌ | ❌ | ❌ | ✅ |
| Analytics | ✅ | ❌ | ❌ | ✅ |
| Settings | ✅ | ❌ | ❌ | ❌ |

> Items marked ❌ are hidden from the sidebar entirely. Items marked 👁️ are visible but in read-only mode (add/edit/delete buttons hidden).

---

## 3. Entry Points

| Scenario | Landing Page |
|---|---|
| Unauthenticated user | `/login` |
| Authenticated user (any role) | `/dashboard` |
| Expired / invalid token | Redirect to `/login` with toast "Session expired" |
| Direct URL to protected page (unauthenticated) | Redirect to `/login`, then redirect back after success |
| Role trying to access forbidden page | Redirect to `/dashboard` with toast "Access denied" |

---

## 4. Auth Flow

```mermaid
flowchart TD
    A[User opens app] --> B{Has valid JWT?}
    B -->|Yes| C[Redirect to /dashboard]
    B -->|No| D[Show /login]
    D --> E[User enters email + password + selects role]
    E --> F{Valid credentials?}
    F -->|Yes| G[Server returns JWT + refresh token]
    G --> H[Store tokens — access in memory, refresh in HTTP-only cookie]
    H --> C
    F -->|No| I{Attempts < 5?}
    I -->|Yes| J[Show error: Invalid credentials]
    J --> D
    I -->|No| K[Account locked — show lockout message]
    K --> L[Wait 15 minutes or admin unlock]
    C --> M[Load Dashboard with role-specific data]
```

### Logout Flow
1. User clicks avatar → dropdown → "Sign Out"
2. Client clears access token from memory
3. Server invalidates refresh token
4. Redirect to `/login`

---

## 5. Key User Journeys

### 5.1 Journey A: Create & Dispatch a Trip (Dispatcher)

```mermaid
flowchart LR
    A[Login as Dispatcher] --> B[Dashboard — view KPIs]
    B --> C[Navigate to Trips]
    C --> D[Fill Trip Form]
    D --> D1[Select Source]
    D --> D2[Select Destination]
    D --> D3[Select Vehicle — Available only]
    D --> D4[Select Driver — Available only]
    D --> D5[Enter Cargo Weight]
    D --> D6[Enter Planned Distance]
    D --> E{Cargo ≤ Vehicle Capacity?}
    E -->|No| F[Error: Capacity exceeded — dispatch blocked]
    E -->|Yes| G[Click Dispatch]
    G --> H[Trip status → Dispatched]
    H --> I[Vehicle status → On Trip]
    H --> J[Driver status → On Trip]
    H --> K[Trip appears on Live Board]
```

**Trip Completion Sub-flow:**
```
Dispatched Trip → Click "Complete" → Enter final odometer + fuel consumed
→ Vehicle status → Available
→ Driver status → Available
→ Fuel log auto-created → Expenses updated
→ Analytics recalculated
```

### 5.2 Journey B: Vehicle Maintenance Cycle (Fleet Manager)

```mermaid
flowchart LR
    A[Login as Fleet Manager] --> B[Navigate to Maintenance]
    B --> C[Fill Log Service Record form]
    C --> C1[Select Vehicle]
    C --> C2[Enter Service Type]
    C --> C3[Enter Cost]
    C --> C4[Enter Date]
    C --> C5[Status = Active]
    C --> D[Click Save]
    D --> E[Vehicle status → In Shop]
    E --> F[Vehicle removed from Trip Dispatcher pool]
    F --> G[Service record appears in Service Log table]
    G --> H[When repair done → Mark as Completed]
    H --> I[Vehicle status → Available]
    I --> J[Vehicle returns to Trip Dispatcher pool]
```

### 5.3 Journey C: Review Operational Analytics (Financial Analyst)

```mermaid
flowchart LR
    A[Login as Financial Analyst] --> B[Dashboard — view high-level KPIs]
    B --> C[Navigate to Fuel & Expenses]
    C --> D[Review fuel logs per vehicle]
    C --> E[Review other expenses per trip]
    C --> F[View Total Operational Cost]
    F --> G[Navigate to Analytics]
    G --> H[View Fuel Efficiency KPI]
    G --> I[View Fleet Utilization %]
    G --> J[View Vehicle ROI %]
    G --> K[View Monthly Revenue chart]
    G --> L[View Top Costliest Vehicles]
    L --> M[Export CSV report]
```

---

## 6. Edge Cases & States

### 6.1 Empty States

| Page | Empty State Message | Action |
|---|---|---|
| Fleet | "No vehicles registered yet" | CTA button "Add Your First Vehicle" |
| Drivers | "No drivers added yet" | CTA button "Add Your First Driver" |
| Trips | "No trips created yet" | CTA button "Create Your First Trip" |
| Maintenance | "No maintenance records" | CTA button "Log a Service Record" |
| Fuel & Expenses | "No fuel logs recorded" | CTA buttons "Log Fuel" / "Add Expense" |
| Analytics | "Not enough data for analytics" | Info message "Complete trips to generate reports" |
| Dashboard (Recent Trips) | "No recent trips to display" | — |

### 6.2 Error States

| Scenario | Behavior |
|---|---|
| Login — Invalid credentials | Red inline error below form + shake animation |
| Login — Account locked | Red banner: "Account locked after 5 failed attempts. Try again in 15 minutes." |
| Trip — Cargo exceeds capacity | Red validation card: "Vehicle Capacity: X kg, Cargo Weight: Y kg — ✗ Capacity exceeded by Z kg — dispatch blocked" + Dispatch button disabled |
| Trip — Driver/Vehicle already On Trip | Dropdown does not show them (filtered server-side) |
| Trip — Expired license driver | Dropdown does not show them; if somehow submitted, server rejects with error |
| Network error | Toast: "Something went wrong. Please try again." |
| 404 page | Custom "Page not found" with back-to-dashboard link |
| 403 forbidden | Redirect to dashboard + toast "You don't have permission" |

### 6.3 Loading States

| Component | Loading Pattern |
|---|---|
| Tables | Skeleton rows (5 rows of shimmer placeholders) |
| KPI Cards | Skeleton card with pulsing placeholder |
| Charts | Skeleton chart area with shimmer |
| Forms (submit) | Button text replaced with spinner + "Saving..." |
| Full page | Centered spinner with "Loading TransitOps..." |

---

## 7. Modal / Drawer / Overlay Interactions

| Interaction | Type | Trigger | Content |
|---|---|---|---|
| Add Vehicle | **Modal / Dialog** | Click "+ Add Vehicle" button | Vehicle registration form |
| Edit Vehicle | **Modal / Dialog** | Click row action → "Edit" | Pre-filled vehicle form |
| Delete Vehicle | **Confirmation Dialog** | Click row action → "Delete" | "Are you sure? This cannot be undone." with Confirm/Cancel |
| Add Driver | **Modal / Dialog** | Click "+ Add Driver" button | Driver registration form |
| Edit Driver | **Modal / Dialog** | Click row action → "Edit" | Pre-filled driver form |
| Log Fuel | **Modal / Dialog** | Click "+ Log Fuel" button | Fuel log entry form |
| Add Expense | **Modal / Dialog** | Click "+ Add Expense" button | Expense entry form |
| Complete Trip | **Confirmation Dialog** | Click "Complete" on live board card | Final odometer + fuel consumed fields |
| Cancel Trip | **Confirmation Dialog** | Click "Cancel" on live board card | "Are you sure? Vehicle and driver will be marked Available." |
| Export CSV | **Direct download** | Click "Export CSV" | Browser file download — no modal |

---

## 8. Redirect Logic

| Action | Redirect Target |
|---|---|
| Successful login | `/dashboard` |
| Logout | `/login` |
| Create vehicle → success | Stay on `/fleet` with success toast |
| Create driver → success | Stay on `/drivers` with success toast |
| Dispatch trip → success | Stay on `/trips`, trip appears on Live Board |
| Complete trip → success | Stay on `/trips`, trip card updates to "Completed" |
| Save maintenance record | Stay on `/maintenance` with success toast |
| Save settings | Stay on `/settings` with success toast |
| Unauthorized API response (401) | `/login` with "Session expired" toast |
| Forbidden API response (403) | `/dashboard` with "Access denied" toast |

---

## 9. Page-Level Detail

### 9.1 Login Page (`/login`)

- **Layout**: Split screen — dark branded left panel (logo, tagline, role descriptions) + white right panel (login form)
- **Form fields**: Email, Password, Role (RBAC) dropdown, Remember Me checkbox
- **Actions**: Sign In button (amber/orange), Forgot Password link
- **Post-login note**: Below form, shows role → module access mapping
- **Footer**: "TransitOps © 2026 · RBAC Enabled"

### 9.2 Dashboard (`/dashboard`)

- **Layout**: Filters bar (top) → KPI cards row → two-column: Recent Trips table (left) + Vehicle Status horizontal bar chart (right)
- **Filters**: Vehicle Type (All/Van/Truck/Mini), Status (All/Available/On Trip/In Shop/Retired), Region (All/...)
- **KPI Cards** (7 total): Active Vehicles, Available Vehicles, Vehicles in Maintenance, Active Trips, Pending Trips, Drivers On Duty, Fleet Utilization %
- **Recent Trips Table**: Columns — Trip ID, Vehicle, Driver, Status (color badge), ETA/Notes
- **Vehicle Status Chart**: Horizontal stacked bar showing Available / On Trip / In Shop / Retired counts

### 9.3 Fleet — Vehicle Registry (`/fleet`)

- **Layout**: Filter bar + search + "+ Add Vehicle" button → data table
- **Filters**: Type dropdown, Status dropdown, Registration number search
- **Table columns**: Reg. No. (Unique), Name/Model, Type, Capacity, Odometer, Acq. Cost, Status (color badge)
- **Row actions**: Edit, Delete (confirmation dialog)
- **Business rule note**: Red text "Registration No. must be unique · Retired/In Shop vehicles are hidden from Trip Dispatcher"

### 9.4 Drivers & Safety Profiles (`/drivers`)

- **Layout**: Search bar + "+ Add Driver" button → data table → status toggle filter buttons at bottom
- **Table columns**: Driver Name, License No, Category, Expiry, Contact, Trip Compliance %, Safety Score (color badge), Status (color badge)
- **Status toggle buttons**: Available (green), On Trip (blue), Off Duty (gray), Suspended (orange/red)
- **Business rule note**: Red text "Expired license or Suspended status → blocked from trip assignment"

### 9.5 Trip Dispatcher (`/trips`)

- **Layout**: Two-column — Left: Trip Lifecycle stepper + Create Trip form | Right: Live Board (trip cards)
- **Lifecycle stepper**: Draft → Dispatched → Completed → Cancelled (visual progress indicator)
- **Form fields**: Source, Destination, Vehicle (Available Only dropdown), Driver (Available Only dropdown), Cargo Weight (kg), Planned Distance (km)
- **Validation card**: Shows capacity comparison; if exceeded, displays error + disables Dispatch button
- **Buttons**: Dispatch (primary), Cancel (secondary)
- **Live Board cards**: Trip ID, Route (Source → Destination), Vehicle/Driver, Status badge, ETA/Notes

### 9.6 Maintenance (`/maintenance`)

- **Layout**: Two-column — Left: Log Service Record form | Right: Service Log table
- **Form fields**: Vehicle (dropdown), Service Type (text), Cost (number), Date (date picker), Status (Active/Completed)
- **Service Log columns**: Vehicle, Service Type, Cost, Status (color badge)
- **State transition diagram** shown on page:
  - `Available` → (create active record) → `In Shop`
  - `In Shop` → (close/complete record) → `Available`

### 9.7 Fuel & Expense Management (`/fuel-expenses`)

- **Layout**: Fuel Logs table (top) + Other Expenses table (bottom) + Total Operational Cost row
- **Action buttons**: "+ Log Fuel" (amber), "+ Add Expense" (amber)
- **Fuel Logs columns**: Vehicle, Date, Liters, Fuel Cost
- **Other Expenses columns**: Trip, Vehicle, Toll, Other, Maint./Licenses, Total, Status (linked to trip status)
- **Total row**: "Total Operational Cost (Auto) = Fuel + Maint" → highlighted total value

### 9.8 Reports & Analytics (`/analytics`)

- **Layout**: KPI summary cards row → two-column: Monthly Revenue bar chart (left) + Top Costliest Vehicles horizontal bar chart (right)
- **KPI Cards** (4): Fuel Efficiency (km/l), Fleet Utilization (%), Operational Cost (₹), Vehicle ROI (%)
- **ROI Formula**: `(Revenue − (Maintenance + Fuel)) / Acquisition Cost`
- **Export**: CSV export button; PDF export (bonus)

### 9.9 Settings & RBAC (`/settings`)

- **Layout**: Two-column — Left: General Settings form | Right: RBAC Permission Matrix (read-only table)
- **General Settings fields**: Depot Name, Currency, Distance Unit
- **Save button**: Blue primary button
- **RBAC Matrix**: Table showing Role × Module access (✓ = Full, View = Read-Only, — = No Access)
- **Access**: Only Fleet Manager role can access this page
