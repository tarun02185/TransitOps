import { Response, NextFunction } from 'express';
import { analyticsService } from '../services/analytics.service';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getSummary(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const summary = await analyticsService.getSummary();
    sendSuccess(res, summary);
  } catch (error) { next(error); }
}

export async function getRevenueChart(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await analyticsService.getRevenueChart();
    sendSuccess(res, data);
  } catch (error) { next(error); }
}

export async function getCostliestVehicles(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await analyticsService.getCostliestVehicles();
    sendSuccess(res, data);
  } catch (error) { next(error); }
}
