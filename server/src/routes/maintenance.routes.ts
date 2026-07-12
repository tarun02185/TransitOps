import { Router } from 'express';
import { getMaintenanceLogs, createMaintenanceLog, updateMaintenanceLog } from '../controllers/maintenance.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('fleet_manager', 'dispatcher', 'financial_analyst'), getMaintenanceLogs);
router.post('/', authorizeRoles('fleet_manager'), createMaintenanceLog);
router.put('/:id', authorizeRoles('fleet_manager'), updateMaintenanceLog);

export default router;
