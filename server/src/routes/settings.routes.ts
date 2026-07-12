import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorize('settings', 'read'), getSettings);
router.put('/', authorize('settings', 'full'), updateSettings);

export default router;
