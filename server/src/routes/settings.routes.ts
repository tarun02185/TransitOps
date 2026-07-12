import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('fleet_manager'), getSettings);
router.put('/', authorizeRoles('fleet_manager'), updateSettings);

export default router;
