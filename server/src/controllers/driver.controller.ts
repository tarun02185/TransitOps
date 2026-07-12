import { Response, NextFunction } from 'express';
import { driverService } from '../services/driver.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getDrivers(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { status, search } = req.query;
    const drivers = await driverService.getAll({ status: status as string, search: search as string });
    sendSuccess(res, drivers);
  } catch (error) { next(error); }
}

export async function getDriver(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const driver = await driverService.getById((req.params.id as string));
    sendSuccess(res, driver);
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}

export async function getAvailableDrivers(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const drivers = await driverService.getAvailable();
    sendSuccess(res, drivers);
  } catch (error) { next(error); }
}

export async function createDriver(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const driver = await driverService.create(req.body, req.user!.userId);
    sendCreated(res, driver);
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}

export async function updateDriver(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const driver = await driverService.update((req.params.id as string), req.body);
    sendSuccess(res, driver, 'Driver updated');
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}

export async function deleteDriver(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await driverService.delete((req.params.id as string));
    sendSuccess(res, null, 'Driver deleted');
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}
