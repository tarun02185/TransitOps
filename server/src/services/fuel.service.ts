import prisma from '../utils/prisma';

export class FuelService {
  async getAll() {
    return prisma.fuelLog.findMany({
      include: { vehicle: true, trip: true },
      orderBy: { fuelDate: 'desc' },
    });
  }

  async create(data: any, userId: string) {
    return prisma.fuelLog.create({
      data: {
        vehicleId: data.vehicleId,
        tripId: data.tripId || null,
        liters: data.liters,
        cost: data.cost,
        fuelDate: new Date(data.fuelDate),
        createdById: userId,
      },
      include: { vehicle: true },
    });
  }
}

export const fuelService = new FuelService();
