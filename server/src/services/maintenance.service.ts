import prisma from '../utils/prisma';

export class MaintenanceService {
  async getAll() {
    return prisma.maintenanceLog.findMany({
      include: { vehicle: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: any, userId: string) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id: data.vehicleId } });
    if (!vehicle) throw { statusCode: 404, message: 'Vehicle not found' };
    if (vehicle.status === 'On_Trip') throw { statusCode: 400, message: 'Cannot create maintenance for a vehicle on trip' };

    // Transaction: create log + update vehicle status
    const [log] = await prisma.$transaction([
      prisma.maintenanceLog.create({
        data: {
          vehicleId: data.vehicleId,
          serviceType: data.serviceType,
          cost: data.cost,
          serviceDate: new Date(data.serviceDate),
          status: data.status || 'Active',
          notes: data.notes,
          createdById: userId,
        },
        include: { vehicle: true },
      }),
      ...(data.status !== 'Completed'
        ? [prisma.vehicle.update({ where: { id: data.vehicleId }, data: { status: 'In_Shop' } })]
        : []),
    ]);

    return log;
  }

  async update(id: string, data: any) {
    const log = await prisma.maintenanceLog.findUnique({ where: { id }, include: { vehicle: true } });
    if (!log) throw { statusCode: 404, message: 'Maintenance record not found' };

    // If completing maintenance, restore vehicle to Available (unless Retired)
    if (data.status === 'Completed' && log.status === 'Active') {
      const vehicle = log.vehicle;
      await prisma.$transaction([
        prisma.maintenanceLog.update({
          where: { id },
          data: { status: 'Completed', completedAt: new Date() },
        }),
        ...(vehicle.status !== 'Retired'
          ? [prisma.vehicle.update({ where: { id: vehicle.id }, data: { status: 'Available' } })]
          : []),
      ]);
      return prisma.maintenanceLog.findUnique({ where: { id }, include: { vehicle: true } });
    }

    return prisma.maintenanceLog.update({
      where: { id },
      data,
      include: { vehicle: true },
    });
  }
}

export const maintenanceService = new MaintenanceService();
