import { Response, NextFunction } from 'express';
import { fuelService } from '../services/fuel.service';
import { sendSuccess, sendCreated } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getFuelLogs(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const logs = await fuelService.getAll();
    sendSuccess(res, logs);
  } catch (error) { next(error); }
}

export async function createFuelLog(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const log = await fuelService.create(req.body, req.user!.userId);
    sendCreated(res, log);
  } catch (error) { next(error); }
}
