import { Router } from 'express';
import { getMaintenanceLogs, createMaintenanceLog, updateMaintenanceLog } from '../controllers/maintenance.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorize('maintenance', 'read'), getMaintenanceLogs);
router.post('/', authorize('maintenance', 'full'), createMaintenanceLog);
router.put('/:id', authorize('maintenance', 'full'), updateMaintenanceLog);

export default router;
