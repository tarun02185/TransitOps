import { Response, NextFunction } from 'express';
import { maintenanceService } from '../services/maintenance.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getMaintenanceLogs(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const logs = await maintenanceService.getAll();
    sendSuccess(res, logs);
  } catch (error) { next(error); }
}

export async function createMaintenanceLog(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const log = await maintenanceService.create(req.body, req.user!.userId);
    sendCreated(res, log);
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}

export async function updateMaintenanceLog(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const log = await maintenanceService.update((req.params.id as string), req.body);
    sendSuccess(res, log, 'Maintenance record updated');
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}
