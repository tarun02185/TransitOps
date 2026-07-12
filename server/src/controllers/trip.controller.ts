import { Response, NextFunction } from 'express';
import { tripService } from '../services/trip.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getTrips(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { status } = req.query;
    const trips = await tripService.getAll({ status: status as string });
    sendSuccess(res, trips);
  } catch (error) { next(error); }
}

export async function getTrip(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const trip = await tripService.getById((req.params.id as string));
    sendSuccess(res, trip);
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}

export async function createTrip(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const trip = await tripService.create(req.body, req.user!.userId);
    sendCreated(res, trip);
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}

export async function dispatchTrip(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await tripService.dispatch((req.params.id as string));
    sendSuccess(res, result[0], 'Trip dispatched');
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}

export async function completeTrip(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await tripService.complete((req.params.id as string), req.body, req.user!.userId);
    sendSuccess(res, result[0], 'Trip completed');
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}

export async function cancelTrip(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await tripService.cancel((req.params.id as string));
    sendSuccess(res, result[0], 'Trip cancelled');
  } catch (error: any) {
    error.statusCode ? sendError(res, error.message, error.statusCode) : next(error);
  }
}
