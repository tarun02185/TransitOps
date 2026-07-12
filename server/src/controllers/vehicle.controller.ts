import { Response, NextFunction } from 'express';
import { vehicleService } from '../services/vehicle.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getVehicles(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { type, status, search } = req.query;
    const vehicles = await vehicleService.getAll({
      type: type as string, status: status as string, search: search as string,
    });
    sendSuccess(res, vehicles);
  } catch (error) { next(error); }
}

export async function getVehicle(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const vehicle = await vehicleService.getById((req.params.id as string));
    sendSuccess(res, vehicle);
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}

export async function getAvailableVehicles(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const vehicles = await vehicleService.getAvailable();
    sendSuccess(res, vehicles);
  } catch (error) { next(error); }
}

export async function createVehicle(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const vehicle = await vehicleService.create(req.body, req.user!.userId);
    sendCreated(res, vehicle);
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}

export async function updateVehicle(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const vehicle = await vehicleService.update((req.params.id as string), req.body);
    sendSuccess(res, vehicle, 'Vehicle updated');
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}

export async function deleteVehicle(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await vehicleService.delete((req.params.id as string));
    sendSuccess(res, null, 'Vehicle deleted');
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}
