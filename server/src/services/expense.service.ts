import prisma from '../utils/prisma';

export class ExpenseService {
  async getAll() {
    return prisma.expense.findMany({
      include: { vehicle: true, trip: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: any, userId: string) {
    return prisma.expense.create({
      data: {
        tripId: data.tripId || null,
        vehicleId: data.vehicleId,
        tollCost: data.tollCost || 0,
        otherCost: data.otherCost || 0,
        maintenanceCost: data.maintenanceCost || 0,
        description: data.description,
        createdById: userId,
      },
      include: { vehicle: true, trip: true },
    });
  }
}

export const expenseService = new ExpenseService();
