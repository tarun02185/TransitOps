import { Router } from 'express';
import { getSummary, getRevenueChart, getCostliestVehicles } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/summary', authorizeRoles('fleet_manager', 'dispatcher', 'safety_officer', 'financial_analyst'), getSummary);
router.get('/revenue-chart', authorizeRoles('fleet_manager', 'financial_analyst'), getRevenueChart);
router.get('/costliest-vehicles', authorizeRoles('fleet_manager', 'financial_analyst'), getCostliestVehicles);

export default router;
