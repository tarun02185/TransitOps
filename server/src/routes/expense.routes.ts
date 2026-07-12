import { Router } from 'express';
import { getExpenses, createExpense } from '../controllers/expense.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorize('expenses', 'read'), getExpenses);
router.post('/', authorize('expenses', 'full'), createExpense);

export default router;
