import { Router } from 'express';
import { getDashboard } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

// Dashboard is accessible to all authenticated roles
router.get('/', getDashboard);

export default router;
