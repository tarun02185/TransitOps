import { Response, NextFunction } from 'express';
import { expenseService } from '../services/expense.service';
import { sendSuccess, sendCreated } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getExpenses(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const expenses = await expenseService.getAll();
    sendSuccess(res, expenses);
  } catch (error) { next(error); }
}

export async function createExpense(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const expense = await expenseService.create(req.body, req.user!.userId);
    sendCreated(res, expense);
  } catch (error) { next(error); }
}
