export interface Vehicle {
  id: string;
  registrationNumber: string;
  nameModel: string;
  type: string;
  maxLoadCapacityKg: number;
  odometerKm: number;
  acquisitionCost: number;
  status: 'Available' | 'On_Trip' | 'In_Shop' | 'Retired';
  region?: string;
  createdAt: string;
}

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  licenseCategory: string;
  licenseExpiryDate: string;
  contactNumber: string;
  safetyScore: number;
  tripCompliancePct: number;
  status: 'Available' | 'On_Trip' | 'Off_Duty' | 'Suspended';
  createdAt: string;
}

export interface Trip {
  id: string;
  tripCode: string;
  source: string;
  destination: string;
  vehicleId?: string;
  driverId?: string;
  vehicle?: Vehicle;
  driver?: Driver;
  cargoWeightKg: number;
  plannedDistanceKm: number;
  actualDistanceKm?: number;
  fuelConsumedLiters?: number;
  finalOdometerKm?: number;
  status: 'Draft' | 'Dispatched' | 'Completed' | 'Cancelled';
  eta?: string;
  notes?: string;
  revenue?: number;
  dispatchedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  createdAt: string;
}

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  vehicle?: Vehicle;
  serviceType: string;
  cost: number;
  serviceDate: string;
  status: 'Active' | 'Completed';
  notes?: string;
  completedAt?: string;
  createdAt: string;
}

export interface FuelLog {
  id: string;
  vehicleId: string;
  vehicle?: Vehicle;
  tripId?: string;
  trip?: Trip;
  liters: number;
  cost: number;
  fuelDate: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  tripId?: string;
  trip?: Trip;
  vehicleId: string;
  vehicle?: Vehicle;
  tollCost: number;
  otherCost: number;
  maintenanceCost: number;
  description?: string;
  createdAt: string;
}

export interface DashboardData {
  kpis: {
    activeVehicles: number;
    availableVehicles: number;
    inMaintenance: number;
    activeTrips: number;
    pendingTrips: number;
    driversOnDuty: number;
    fleetUtilization: number;
  };
  recentTrips: {
    id: string;
    tripCode: string;
    vehicle: string;
    driver: string;
    status: string;
    eta: string;
    route: string;
  }[];
  vehicleStatusCounts: Record<string, number>;
}

export interface AnalyticsSummary {
  fuelEfficiency: number;
  fleetUtilization: number;
  operationalCost: number;
  vehicleRoi: number;
}

export const STATUS_COLORS: Record<string, string> = {
  Available: 'bg-green-600',
  On_Trip: 'bg-blue-600',
  'On Trip': 'bg-blue-600',
  In_Shop: 'bg-orange-500',
  'In Shop': 'bg-orange-500',
  Retired: 'bg-red-600',
  Off_Duty: 'bg-gray-500',
  'Off Duty': 'bg-gray-500',
  Suspended: 'bg-orange-500',
  Draft: 'bg-gray-500',
  Dispatched: 'bg-blue-600',
  Completed: 'bg-green-600',
  Cancelled: 'bg-red-600',
  Active: 'bg-orange-500',
};

export const VEHICLE_TYPES = ['Van', 'Truck', 'Mini', 'Bus'];
export const VEHICLE_STATUSES = ['Available', 'On_Trip', 'In_Shop', 'Retired'];
export const DRIVER_STATUSES = ['Available', 'On_Trip', 'Off_Duty', 'Suspended'];
export const TRIP_STATUSES = ['Draft', 'Dispatched', 'Completed', 'Cancelled'];

export function formatStatus(status: string): string {
  return status.replace(/_/g, ' ');
}

export const ROLE_SIDEBAR_ITEMS: Record<string, string[]> = {
  fleet_manager: ['dashboard', 'fleet', 'drivers', 'maintenance', 'analytics', 'settings'],
  dispatcher: ['dashboard', 'fleet', 'trips'],
  safety_officer: ['dashboard', 'drivers', 'trips'],
  financial_analyst: ['dashboard', 'fleet', 'fuel-expenses', 'analytics'],
};

export const ROLE_PERMISSIONS: Record<string, Record<string, 'full' | 'read' | 'none'>> = {
  fleet_manager: { vehicles: 'full', drivers: 'full', trips: 'none', maintenance: 'full', fuel_logs: 'none', expenses: 'none', analytics: 'full', settings: 'full' },
  dispatcher: { vehicles: 'read', drivers: 'none', trips: 'full', maintenance: 'none', fuel_logs: 'none', expenses: 'none', analytics: 'none', settings: 'none' },
  safety_officer: { vehicles: 'none', drivers: 'full', trips: 'read', maintenance: 'none', fuel_logs: 'none', expenses: 'none', analytics: 'none', settings: 'none' },
  financial_analyst: { vehicles: 'read', drivers: 'none', trips: 'none', maintenance: 'none', fuel_logs: 'full', expenses: 'full', analytics: 'full', settings: 'none' },
};
