import prisma from '../utils/prisma';
import { DriverStatus } from '@prisma/client';

export class DriverService {
  async getAll(filters?: { status?: string; search?: string }) {
    const where: any = {};
    if (filters?.status && filters.status !== 'All') where.status = filters.status as DriverStatus;
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { licenseNumber: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    return prisma.driver.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  async getById(id: string) {
    const driver = await prisma.driver.findUnique({ where: { id } });
    if (!driver) throw { statusCode: 404, message: 'Driver not found' };
    return driver;
  }

  async getAvailable() {
    return prisma.driver.findMany({
      where: {
        status: 'Available',
        licenseExpiryDate: { gt: new Date() },
      },
      orderBy: { name: 'asc' },
    });
  }

  async create(data: any, userId: string) {
    const existing = await prisma.driver.findUnique({ where: { licenseNumber: data.licenseNumber } });
    if (existing) throw { statusCode: 409, message: 'License number already exists' };

    return prisma.driver.create({
      data: {
        ...data,
        licenseExpiryDate: new Date(data.licenseExpiryDate),
        createdById: userId,
      },
    });
  }

  async update(id: string, data: any) {
    const driver = await prisma.driver.findUnique({ where: { id } });
    if (!driver) throw { statusCode: 404, message: 'Driver not found' };

    if (data.licenseNumber && data.licenseNumber !== driver.licenseNumber) {
      const existing = await prisma.driver.findUnique({ where: { licenseNumber: data.licenseNumber } });
      if (existing) throw { statusCode: 409, message: 'License number already exists' };
    }

    const updateData = { ...data };
    if (data.licenseExpiryDate) updateData.licenseExpiryDate = new Date(data.licenseExpiryDate);

    return prisma.driver.update({ where: { id }, data: updateData });
  }

  async delete(id: string) {
    const driver = await prisma.driver.findUnique({ where: { id } });
    if (!driver) throw { statusCode: 404, message: 'Driver not found' };
    if (driver.status === 'On_Trip') throw { statusCode: 400, message: 'Cannot delete a driver that is currently on a trip' };

    return prisma.driver.delete({ where: { id } });
  }
}

export const driverService = new DriverService();
