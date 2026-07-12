import { Router } from 'express';
import { getFuelLogs, createFuelLog } from '../controllers/fuel.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorize('fuel_logs', 'read'), getFuelLogs);
router.post('/', authorize('fuel_logs', 'full'), createFuelLog);

export default router;
