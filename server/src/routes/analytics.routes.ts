import { Router } from 'express';
import { getSummary, getRevenueChart, getCostliestVehicles } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/summary', authorize('analytics', 'read'), getSummary);
router.get('/revenue-chart', authorize('analytics', 'read'), getRevenueChart);
router.get('/costliest-vehicles', authorize('analytics', 'read'), getCostliestVehicles);

export default router;
