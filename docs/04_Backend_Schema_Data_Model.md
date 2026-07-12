# TransitOps — Backend Schema (Data Model & Auth Architecture)

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ VEHICLES : "manages"
    USERS ||--o{ DRIVERS : "manages"
    USERS ||--o{ TRIPS : "creates"
    USERS ||--o{ MAINTENANCE_LOGS : "creates"
    USERS ||--o{ FUEL_LOGS : "creates"
    USERS ||--o{ EXPENSES : "creates"
    ROLES ||--o{ USERS : "assigned_to"
    VEHICLES ||--o{ TRIPS : "assigned_to"
    VEHICLES ||--o{ MAINTENANCE_LOGS : "serviced_in"
    VEHICLES ||--o{ FUEL_LOGS : "fueled"
    VEHICLES ||--o{ EXPENSES : "incurs"
    DRIVERS ||--o{ TRIPS : "drives"
    TRIPS ||--o{ EXPENSES : "generates"
    TRIPS ||--o{ FUEL_LOGS : "logs_fuel"
```

---

## 2. Database Tables

### 2.1 `roles`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Unique role identifier |
| `name` | `VARCHAR(50)` | NOT NULL, UNIQUE | Role name |
| `description` | `VARCHAR(255)` | NULLABLE | Human-readable description |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Record creation timestamp |

**Seed data:**

| name | description |
|---|---|
| `fleet_manager` | Oversees fleet assets, maintenance, vehicle lifecycle |
| `dispatcher` | Creates trips, assigns vehicles and drivers |
| `safety_officer` | Ensures driver compliance, tracks license validity |
| `financial_analyst` | Reviews expenses, fuel consumption, profitability |

---

### 2.2 `users`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Unique user identifier |
| `email` | `VARCHAR(255)` | NOT NULL, UNIQUE | Login email |
| `password_hash` | `VARCHAR(255)` | NOT NULL | bcrypt hashed password |
| `full_name` | `VARCHAR(100)` | NOT NULL | Display name |
| `role_id` | `UUID` | FK → `roles.id`, NOT NULL | Assigned role |
| `is_active` | `BOOLEAN` | NOT NULL, default `true` | Account active status |
| `failed_login_attempts` | `INTEGER` | NOT NULL, default `0` | Failed login counter |
| `locked_until` | `TIMESTAMPTZ` | NULLABLE | Account lockout expiry |
| `last_login_at` | `TIMESTAMPTZ` | NULLABLE | Last successful login |
| `refresh_token` | `VARCHAR(500)` | NULLABLE | Current refresh token (hashed) |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Last update timestamp |

**Indexes:**
- `UNIQUE INDEX idx_users_email ON users(email)`
- `INDEX idx_users_role ON users(role_id)`

**Sensitive fields (encrypted/hashed):**
- `password_hash` — bcrypt, cost factor 12
- `refresh_token` — stored as SHA-256 hash

---

### 2.3 `vehicles`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Unique vehicle identifier |
| `registration_number` | `VARCHAR(20)` | NOT NULL, UNIQUE | Unique registration number |
| `name_model` | `VARCHAR(100)` | NOT NULL | Vehicle name or model |
| `type` | `VARCHAR(20)` | NOT NULL, CHECK `IN ('Van', 'Truck', 'Mini', 'Bus')` | Vehicle category |
| `max_load_capacity_kg` | `DECIMAL(10,2)` | NOT NULL, CHECK `> 0` | Maximum cargo capacity in kg |
| `odometer_km` | `DECIMAL(12,2)` | NOT NULL, default `0` | Current odometer reading in km |
| `acquisition_cost` | `DECIMAL(12,2)` | NOT NULL, CHECK `> 0` | Purchase cost |
| `status` | `VARCHAR(20)` | NOT NULL, default `'Available'`, CHECK `IN ('Available', 'On Trip', 'In Shop', 'Retired')` | Current vehicle status |
| `region` | `VARCHAR(50)` | NULLABLE | Assigned region/depot |
| `created_by` | `UUID` | FK → `users.id`, NOT NULL | User who registered |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Last update timestamp |

**Indexes:**
- `UNIQUE INDEX idx_vehicles_reg ON vehicles(registration_number)`
- `INDEX idx_vehicles_status ON vehicles(status)`
- `INDEX idx_vehicles_type ON vehicles(type)`

---

### 2.4 `drivers`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Unique driver identifier |
| `name` | `VARCHAR(100)` | NOT NULL | Driver full name |
| `license_number` | `VARCHAR(30)` | NOT NULL, UNIQUE | Driving license number |
| `license_category` | `VARCHAR(10)` | NOT NULL, CHECK `IN ('LMV', 'HMV', 'LMV+HMV')` | License category |
| `license_expiry_date` | `DATE` | NOT NULL | License expiration date |
| `contact_number` | `VARCHAR(15)` | NOT NULL | Phone number |
| `safety_score` | `DECIMAL(5,2)` | NOT NULL, default `100.00`, CHECK `BETWEEN 0 AND 100` | Safety compliance score (%) |
| `trip_compliance_pct` | `DECIMAL(5,2)` | NOT NULL, default `100.00`, CHECK `BETWEEN 0 AND 100` | Trip completion compliance (%) |
| `status` | `VARCHAR(20)` | NOT NULL, default `'Available'`, CHECK `IN ('Available', 'On Trip', 'Off Duty', 'Suspended')` | Current driver status |
| `created_by` | `UUID` | FK → `users.id`, NOT NULL | User who registered |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Last update timestamp |

**Indexes:**
- `UNIQUE INDEX idx_drivers_license ON drivers(license_number)`
- `INDEX idx_drivers_status ON drivers(status)`

---

### 2.5 `trips`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Unique trip identifier |
| `trip_code` | `VARCHAR(10)` | NOT NULL, UNIQUE | Human-readable trip ID (e.g., TR001) |
| `source` | `VARCHAR(200)` | NOT NULL | Origin location |
| `destination` | `VARCHAR(200)` | NOT NULL | Destination location |
| `vehicle_id` | `UUID` | FK → `vehicles.id`, NULLABLE | Assigned vehicle (null for draft without vehicle) |
| `driver_id` | `UUID` | FK → `drivers.id`, NULLABLE | Assigned driver (null for draft without driver) |
| `cargo_weight_kg` | `DECIMAL(10,2)` | NOT NULL, CHECK `> 0` | Cargo weight in kg |
| `planned_distance_km` | `DECIMAL(10,2)` | NOT NULL, CHECK `> 0` | Planned trip distance in km |
| `actual_distance_km` | `DECIMAL(10,2)` | NULLABLE | Actual distance (filled on completion) |
| `fuel_consumed_liters` | `DECIMAL(10,2)` | NULLABLE | Fuel consumed (filled on completion) |
| `final_odometer_km` | `DECIMAL(12,2)` | NULLABLE | Ending odometer (filled on completion) |
| `status` | `VARCHAR(20)` | NOT NULL, default `'Draft'`, CHECK `IN ('Draft', 'Dispatched', 'Completed', 'Cancelled')` | Trip lifecycle status |
| `eta` | `VARCHAR(100)` | NULLABLE | Estimated time of arrival (text) |
| `notes` | `TEXT` | NULLABLE | Additional notes |
| `dispatched_at` | `TIMESTAMPTZ` | NULLABLE | When trip was dispatched |
| `completed_at` | `TIMESTAMPTZ` | NULLABLE | When trip was completed |
| `cancelled_at` | `TIMESTAMPTZ` | NULLABLE | When trip was cancelled |
| `created_by` | `UUID` | FK → `users.id`, NOT NULL | User who created the trip |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Last update timestamp |

**Indexes:**
- `UNIQUE INDEX idx_trips_code ON trips(trip_code)`
- `INDEX idx_trips_status ON trips(status)`
- `INDEX idx_trips_vehicle ON trips(vehicle_id)`
- `INDEX idx_trips_driver ON trips(driver_id)`
- `INDEX idx_trips_created ON trips(created_at DESC)`

---

### 2.6 `maintenance_logs`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Unique maintenance record ID |
| `vehicle_id` | `UUID` | FK → `vehicles.id`, NOT NULL | Vehicle being serviced |
| `service_type` | `VARCHAR(100)` | NOT NULL | Type of service (e.g., Oil Change, Engine Repair) |
| `cost` | `DECIMAL(12,2)` | NOT NULL, CHECK `>= 0` | Maintenance cost |
| `service_date` | `DATE` | NOT NULL | Date of service |
| `status` | `VARCHAR(20)` | NOT NULL, default `'Active'`, CHECK `IN ('Active', 'Completed')` | Maintenance status |
| `notes` | `TEXT` | NULLABLE | Additional notes |
| `completed_at` | `TIMESTAMPTZ` | NULLABLE | When maintenance was completed |
| `created_by` | `UUID` | FK → `users.id`, NOT NULL | User who logged the record |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Last update timestamp |

**Indexes:**
- `INDEX idx_maint_vehicle ON maintenance_logs(vehicle_id)`
- `INDEX idx_maint_status ON maintenance_logs(status)`

---

### 2.7 `fuel_logs`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Unique fuel log ID |
| `vehicle_id` | `UUID` | FK → `vehicles.id`, NOT NULL | Vehicle fueled |
| `trip_id` | `UUID` | FK → `trips.id`, NULLABLE | Associated trip (if any) |
| `liters` | `DECIMAL(10,2)` | NOT NULL, CHECK `> 0` | Fuel quantity in liters |
| `cost` | `DECIMAL(12,2)` | NOT NULL, CHECK `> 0` | Fuel cost |
| `fuel_date` | `DATE` | NOT NULL | Date of fueling |
| `created_by` | `UUID` | FK → `users.id`, NOT NULL | User who logged |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Record creation timestamp |

**Indexes:**
- `INDEX idx_fuel_vehicle ON fuel_logs(vehicle_id)`
- `INDEX idx_fuel_trip ON fuel_logs(trip_id)`
- `INDEX idx_fuel_date ON fuel_logs(fuel_date DESC)`

---

### 2.8 `expenses`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Unique expense ID |
| `trip_id` | `UUID` | FK → `trips.id`, NULLABLE | Associated trip |
| `vehicle_id` | `UUID` | FK → `vehicles.id`, NOT NULL | Associated vehicle |
| `toll_cost` | `DECIMAL(10,2)` | NOT NULL, default `0` | Toll charges |
| `other_cost` | `DECIMAL(10,2)` | NOT NULL, default `0` | Miscellaneous costs |
| `maintenance_cost` | `DECIMAL(10,2)` | NOT NULL, default `0` | Linked maintenance costs |
| `total_cost` | `DECIMAL(12,2)` | GENERATED ALWAYS AS (`toll_cost + other_cost + maintenance_cost`) STORED | Auto-computed total |
| `description` | `VARCHAR(255)` | NULLABLE | Expense description |
| `created_by` | `UUID` | FK → `users.id`, NOT NULL | User who logged |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Record creation timestamp |

**Indexes:**
- `INDEX idx_expenses_trip ON expenses(trip_id)`
- `INDEX idx_expenses_vehicle ON expenses(vehicle_id)`

---

### 2.9 `settings`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Unique settings ID |
| `key` | `VARCHAR(50)` | NOT NULL, UNIQUE | Setting key |
| `value` | `VARCHAR(255)` | NOT NULL | Setting value |
| `updated_by` | `UUID` | FK → `users.id`, NULLABLE | Last updated by |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Last update timestamp |

**Seed data:**

| key | value |
|---|---|
| `depot_name` | Gandhinagar Depot GJ4 |
| `currency` | INR (₹) |
| `distance_unit` | Kilometers |

---

## 3. Auth Model — Access Control

### 3.1 Route-Level RBAC Middleware

Every API route is protected by two middleware layers:

```
Request → auth.middleware (verify JWT) → rbac.middleware (check role permissions) → Controller
```

### 3.2 Permission Matrix (API Level)

| Endpoint | Method | Fleet Manager | Dispatcher | Safety Officer | Financial Analyst |
|---|---|---|---|---|---|
| `/api/auth/login` | POST | ✅ | ✅ | ✅ | ✅ |
| `/api/auth/refresh` | POST | ✅ | ✅ | ✅ | ✅ |
| `/api/auth/logout` | POST | ✅ | ✅ | ✅ | ✅ |
| `/api/dashboard` | GET | ✅ | ✅ | ✅ (limited) | ✅ (limited) |
| `/api/vehicles` | GET | ✅ | ✅ (read) | ❌ | ✅ (read) |
| `/api/vehicles` | POST | ✅ | ❌ | ❌ | ❌ |
| `/api/vehicles/:id` | PUT | ✅ | ❌ | ❌ | ❌ |
| `/api/vehicles/:id` | DELETE | ✅ | ❌ | ❌ | ❌ |
| `/api/drivers` | GET | ✅ | ❌ | ✅ | ❌ |
| `/api/drivers` | POST | ✅ | ❌ | ✅ | ❌ |
| `/api/drivers/:id` | PUT | ✅ | ❌ | ✅ | ❌ |
| `/api/drivers/:id` | DELETE | ✅ | ❌ | ✅ | ❌ |
| `/api/trips` | GET | ❌ | ✅ | ✅ (read) | ❌ |
| `/api/trips` | POST | ❌ | ✅ | ❌ | ❌ |
| `/api/trips/:id` | PUT | ❌ | ✅ | ❌ | ❌ |
| `/api/trips/:id/dispatch` | POST | ❌ | ✅ | ❌ | ❌ |
| `/api/trips/:id/complete` | POST | ❌ | ✅ | ❌ | ❌ |
| `/api/trips/:id/cancel` | POST | ❌ | ✅ | ❌ | ❌ |
| `/api/maintenance` | GET | ✅ | ❌ | ❌ | ❌ |
| `/api/maintenance` | POST | ✅ | ❌ | ❌ | ❌ |
| `/api/maintenance/:id` | PUT | ✅ | ❌ | ❌ | ❌ |
| `/api/fuel-logs` | GET | ❌ | ❌ | ❌ | ✅ |
| `/api/fuel-logs` | POST | ❌ | ❌ | ❌ | ✅ |
| `/api/expenses` | GET | ❌ | ❌ | ❌ | ✅ |
| `/api/expenses` | POST | ❌ | ❌ | ❌ | ✅ |
| `/api/analytics` | GET | ✅ | ❌ | ❌ | ✅ |
| `/api/analytics/export` | GET | ✅ | ❌ | ❌ | ✅ |
| `/api/settings` | GET | ✅ | ❌ | ❌ | ❌ |
| `/api/settings` | PUT | ✅ | ❌ | ❌ | ❌ |

### 3.3 RBAC Middleware Implementation

```typescript
// Pseudocode for rbac.middleware.ts
type Permission = 'full' | 'read' | 'none';

const ROLE_PERMISSIONS: Record<string, Record<string, Permission>> = {
  fleet_manager: {
    vehicles: 'full', drivers: 'full', trips: 'none',
    maintenance: 'full', fuel_logs: 'none', expenses: 'none',
    analytics: 'full', settings: 'full', dashboard: 'full'
  },
  dispatcher: {
    vehicles: 'read', drivers: 'none', trips: 'full',
    maintenance: 'none', fuel_logs: 'none', expenses: 'none',
    analytics: 'none', settings: 'none', dashboard: 'full'
  },
  safety_officer: {
    vehicles: 'none', drivers: 'full', trips: 'read',
    maintenance: 'none', fuel_logs: 'none', expenses: 'none',
    analytics: 'none', settings: 'none', dashboard: 'read'
  },
  financial_analyst: {
    vehicles: 'read', drivers: 'none', trips: 'none',
    maintenance: 'none', fuel_logs: 'full', expenses: 'full',
    analytics: 'full', settings: 'none', dashboard: 'read'
  }
};
```

---

## 4. Business Rule Enforcement (Database & Service Layer)

### 4.1 Trigger: Trip Dispatch

```
ON trip.status change to 'Dispatched':
  1. CHECK vehicle.status = 'Available' → ELSE reject
  2. CHECK driver.status = 'Available' → ELSE reject
  3. CHECK driver.license_expiry_date > TODAY → ELSE reject
  4. CHECK driver.status ≠ 'Suspended' → ELSE reject
  5. CHECK trip.cargo_weight_kg ≤ vehicle.max_load_capacity_kg → ELSE reject
  6. UPDATE vehicle SET status = 'On Trip'
  7. UPDATE driver SET status = 'On Trip'
  8. UPDATE trip SET dispatched_at = NOW()
```

### 4.2 Trigger: Trip Completion

```
ON trip.status change to 'Completed':
  1. UPDATE vehicle SET status = 'Available', odometer_km = trip.final_odometer_km
  2. UPDATE driver SET status = 'Available'
  3. INSERT INTO fuel_logs (vehicle, trip, liters, cost, date)
  4. UPDATE trip SET completed_at = NOW()
```

### 4.3 Trigger: Trip Cancellation

```
ON trip.status change to 'Cancelled':
  1. IF vehicle assigned → UPDATE vehicle SET status = 'Available'
  2. IF driver assigned → UPDATE driver SET status = 'Available'
  3. UPDATE trip SET cancelled_at = NOW()
```

### 4.4 Trigger: Maintenance Created (Active)

```
ON maintenance_logs INSERT WHERE status = 'Active':
  1. CHECK vehicle.status ≠ 'On Trip' → ELSE reject (can't pull vehicle mid-trip)
  2. UPDATE vehicle SET status = 'In Shop'
```

### 4.5 Trigger: Maintenance Completed

```
ON maintenance_logs.status change to 'Completed':
  1. IF vehicle.status ≠ 'Retired' → UPDATE vehicle SET status = 'Available'
  2. UPDATE maintenance_logs SET completed_at = NOW()
```

### 4.6 Constraint: Vehicle Registration Uniqueness

```
vehicles.registration_number has UNIQUE constraint
→ DB-level enforcement, cannot be bypassed
```

---

## 5. Computed Analytics Queries

### 5.1 Fuel Efficiency

```sql
SELECT
  v.id,
  v.name_model,
  COALESCE(SUM(t.actual_distance_km) / NULLIF(SUM(fl.liters), 0), 0) AS fuel_efficiency_km_per_l
FROM vehicles v
LEFT JOIN trips t ON t.vehicle_id = v.id AND t.status = 'Completed'
LEFT JOIN fuel_logs fl ON fl.vehicle_id = v.id
GROUP BY v.id, v.name_model;
```

### 5.2 Fleet Utilization

```sql
SELECT
  (COUNT(*) FILTER (WHERE status = 'On Trip')::DECIMAL / COUNT(*)::DECIMAL) * 100 AS fleet_utilization_pct
FROM vehicles
WHERE status != 'Retired';
```

### 5.3 Operational Cost Per Vehicle

```sql
SELECT
  v.id,
  v.name_model,
  COALESCE(SUM(fl.cost), 0) AS total_fuel_cost,
  COALESCE(SUM(ml.cost), 0) AS total_maintenance_cost,
  COALESCE(SUM(fl.cost), 0) + COALESCE(SUM(ml.cost), 0) AS total_operational_cost
FROM vehicles v
LEFT JOIN fuel_logs fl ON fl.vehicle_id = v.id
LEFT JOIN maintenance_logs ml ON ml.vehicle_id = v.id
GROUP BY v.id, v.name_model;
```

### 5.4 Vehicle ROI

```sql
SELECT
  v.id,
  v.name_model,
  ((revenue - (fuel_total + maint_total)) / v.acquisition_cost) * 100 AS roi_pct
FROM vehicles v
-- revenue derived from trip-based billing or configurable
```

> **Note**: Revenue per trip may need a `revenue` column on `trips` table or a configurable rate-per-km in settings.

---

## 6. File / Media Storage (Bonus)

| Use Case | Storage | Path Pattern |
|---|---|---|
| Vehicle documents (RC, insurance) | Local filesystem or Cloudinary | `/uploads/vehicles/{vehicle_id}/{filename}` |
| Profile avatars | Not in scope (use initials) | — |

---

## 7. API Endpoint Summary

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Authenticate user, return tokens |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Invalidate refresh token |
| GET | `/api/auth/me` | Get current user profile |
| GET | `/api/dashboard` | Get KPI data and recent trips |
| GET | `/api/vehicles` | List vehicles (with filters) |
| POST | `/api/vehicles` | Create vehicle |
| GET | `/api/vehicles/:id` | Get single vehicle |
| PUT | `/api/vehicles/:id` | Update vehicle |
| DELETE | `/api/vehicles/:id` | Delete vehicle |
| GET | `/api/vehicles/available` | List available vehicles (for trip form) |
| GET | `/api/drivers` | List drivers (with filters) |
| POST | `/api/drivers` | Create driver |
| GET | `/api/drivers/:id` | Get single driver |
| PUT | `/api/drivers/:id` | Update driver |
| DELETE | `/api/drivers/:id` | Delete driver |
| GET | `/api/drivers/available` | List available drivers (for trip form) |
| GET | `/api/trips` | List trips (with filters) |
| POST | `/api/trips` | Create trip (Draft) |
| GET | `/api/trips/:id` | Get single trip |
| PUT | `/api/trips/:id` | Update trip details |
| POST | `/api/trips/:id/dispatch` | Dispatch a draft trip |
| POST | `/api/trips/:id/complete` | Complete a dispatched trip |
| POST | `/api/trips/:id/cancel` | Cancel a trip |
| GET | `/api/maintenance` | List maintenance logs |
| POST | `/api/maintenance` | Create maintenance record |
| PUT | `/api/maintenance/:id` | Update (complete) maintenance |
| GET | `/api/fuel-logs` | List fuel logs |
| POST | `/api/fuel-logs` | Create fuel log |
| GET | `/api/expenses` | List expenses |
| POST | `/api/expenses` | Create expense record |
| GET | `/api/analytics/summary` | Get analytics KPIs |
| GET | `/api/analytics/revenue-chart` | Monthly revenue data |
| GET | `/api/analytics/costliest-vehicles` | Top costliest vehicles |
| GET | `/api/analytics/export/csv` | Export analytics as CSV |
| GET | `/api/settings` | Get all settings |
| PUT | `/api/settings` | Update settings |
