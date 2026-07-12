import { Router } from 'express';
import { getFuelLogs, createFuelLog } from '../controllers/fuel.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('fleet_manager', 'financial_analyst'), getFuelLogs);
router.post('/', authorizeRoles('fleet_manager'), createFuelLog);

export default router;
