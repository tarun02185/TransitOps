import { Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getSettings(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const settings = await prisma.setting.findMany();
    const result: Record<string, string> = {};
    settings.forEach(s => { result[s.key] = s.value; });
    sendSuccess(res, result);
  } catch (error) { next(error); }
}

export async function updateSettings(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const updates = req.body;
    for (const [key, value] of Object.entries(updates)) {
      await prisma.setting.upsert({
        where: { key },
        update: { value: value as string, updatedById: req.user!.userId },
        create: { key, value: value as string, updatedById: req.user!.userId },
      });
    }
    sendSuccess(res, updates, 'Settings updated');
  } catch (error) { next(error); }
}
