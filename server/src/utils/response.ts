import { Response } from 'express';

export function sendSuccess(res: Response, data: any, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendError(res: Response, message: string, statusCode = 400, errors?: any) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

export function sendCreated(res: Response, data: any, message = 'Created successfully') {
  return sendSuccess(res, data, message, 201);
}
