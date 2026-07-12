import { Router } from 'express';
import { getExpenses, createExpense } from '../controllers/expense.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('fleet_manager', 'financial_analyst'), getExpenses);
router.post('/', authorizeRoles('fleet_manager'), createExpense);

export default router;
