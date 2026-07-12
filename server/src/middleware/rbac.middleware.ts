import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

type Permission = 'full' | 'read' | 'none';

const ROLE_PERMISSIONS: Record<string, Record<string, Permission>> = {
  fleet_manager: {
    dashboard: 'full',
    vehicles: 'full',
    drivers: 'full',
    trips: 'none',
    maintenance: 'full',
    fuel_logs: 'none',
    expenses: 'none',
    analytics: 'full',
    settings: 'full',
  },
  dispatcher: {
    dashboard: 'full',
    vehicles: 'read',
    drivers: 'none',
    trips: 'full',
    maintenance: 'none',
    fuel_logs: 'none',
    expenses: 'none',
    analytics: 'none',
    settings: 'none',
  },
  safety_officer: {
    dashboard: 'read',
    vehicles: 'none',
    drivers: 'full',
    trips: 'read',
    maintenance: 'none',
    fuel_logs: 'none',
    expenses: 'none',
    analytics: 'none',
    settings: 'none',
  },
  financial_analyst: {
    dashboard: 'read',
    vehicles: 'read',
    drivers: 'none',
    trips: 'none',
    maintenance: 'none',
    fuel_logs: 'full',
    expenses: 'full',
    analytics: 'full',
    settings: 'none',
  },
};

export function authorize(module: string, requiredPermission: 'full' | 'read' = 'read') {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const userRole = req.user?.role;

    if (!userRole) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const rolePerms = ROLE_PERMISSIONS[userRole];
    if (!rolePerms) {
      res.status(403).json({ success: false, message: 'Unknown role' });
      return;
    }

    const permission = rolePerms[module] || 'none';

    if (permission === 'none') {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    if (requiredPermission === 'full' && permission !== 'full') {
      res.status(403).json({ success: false, message: 'Insufficient permissions' });
      return;
    }

    next();
  };
}

export { ROLE_PERMISSIONS };
