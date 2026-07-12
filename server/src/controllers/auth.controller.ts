import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password, role } = req.body;
    const result = await authService.login(email, password, role);
    sendSuccess(res, result, 'Login successful');
  } catch (error: any) {
    if (error.statusCode) {
      sendError(res, error.message, error.statusCode);
    } else {
      next(error);
    }
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refresh(refreshToken);
    sendSuccess(res, result, 'Token refreshed');
  } catch (error: any) {
    if (error.statusCode) {
      sendError(res, error.message, error.statusCode);
    } else {
      next(error);
    }
  }
}

export async function logout(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await authService.logout(req.user!.userId);
    sendSuccess(res, null, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await authService.getMe(req.user!.userId);
    sendSuccess(res, user);
  } catch (error: any) {
    if (error.statusCode) {
      sendError(res, error.message, error.statusCode);
    } else {
      next(error);
    }
  }
}
