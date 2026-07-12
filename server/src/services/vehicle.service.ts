import prisma from '../utils/prisma';
import { VehicleStatus } from '@prisma/client';

export class VehicleService {
  async getAll(filters?: { type?: string; status?: string; search?: string }) {
    const where: any = {};
    if (filters?.type && filters.type !== 'All') where.type = filters.type;
    if (filters?.status && filters.status !== 'All') where.status = filters.status as VehicleStatus;
    if (filters?.search) where.registrationNumber = { contains: filters.search, mode: 'insensitive' };

    return prisma.vehicle.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  async getById(id: string) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) throw { statusCode: 404, message: 'Vehicle not found' };
    return vehicle;
  }

  async getAvailable() {
    return prisma.vehicle.findMany({
      where: { status: 'Available' },
      orderBy: { nameModel: 'asc' },
    });
  }

  async create(data: any, userId: string) {
    // Check unique registration
    const existing = await prisma.vehicle.findUnique({ where: { registrationNumber: data.registrationNumber } });
    if (existing) throw { statusCode: 409, message: 'Registration number already exists' };

    return prisma.vehicle.create({
      data: { ...data, createdById: userId },
    });
  }

  async update(id: string, data: any) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) throw { statusCode: 404, message: 'Vehicle not found' };

    // If updating registration number, check uniqueness
    if (data.registrationNumber && data.registrationNumber !== vehicle.registrationNumber) {
      const existing = await prisma.vehicle.findUnique({ where: { registrationNumber: data.registrationNumber } });
      if (existing) throw { statusCode: 409, message: 'Registration number already exists' };
    }

    return prisma.vehicle.update({ where: { id }, data });
  }

  async delete(id: string) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) throw { statusCode: 404, message: 'Vehicle not found' };
    if (vehicle.status === 'On_Trip') throw { statusCode: 400, message: 'Cannot delete a vehicle that is currently on a trip' };

    return prisma.vehicle.delete({ where: { id } });
  }
}

export const vehicleService = new VehicleService();
