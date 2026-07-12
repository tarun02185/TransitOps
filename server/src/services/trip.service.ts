import prisma from '../utils/prisma';

export class TripService {
  async getAll(filters?: { status?: string }) {
    const where: any = {};
    if (filters?.status && filters.status !== 'All') where.status = filters.status;

    return prisma.trip.findMany({
      where,
      include: { vehicle: true, driver: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id: string) {
    const trip = await prisma.trip.findUnique({
      where: { id },
      include: { vehicle: true, driver: true },
    });
    if (!trip) throw { statusCode: 404, message: 'Trip not found' };
    return trip;
  }

  async create(data: any, userId: string) {
    // Generate trip code
    const lastTrip = await prisma.trip.findFirst({ orderBy: { createdAt: 'desc' } });
    let nextNum = 1;
    if (lastTrip) {
      const match = lastTrip.tripCode.match(/TR(\d+)/);
      if (match) nextNum = parseInt(match[1]) + 1;
    }
    const tripCode = `TR${String(nextNum).padStart(3, '0')}`;

    return prisma.trip.create({
      data: {
        ...data,
        tripCode,
        status: 'Draft',
        createdById: userId,
      },
      include: { vehicle: true, driver: true },
    });
  }

  async dispatch(id: string) {
    const trip = await prisma.trip.findUnique({
      where: { id },
      include: { vehicle: true, driver: true },
    });

    if (!trip) throw { statusCode: 404, message: 'Trip not found' };
    if (trip.status !== 'Draft') throw { statusCode: 400, message: 'Only draft trips can be dispatched' };
    if (!trip.vehicleId || !trip.driverId) throw { statusCode: 400, message: 'Vehicle and driver must be assigned before dispatch' };

    // Validate vehicle
    const vehicle = trip.vehicle!;
    if (vehicle.status !== 'Available') throw { statusCode: 400, message: `Vehicle is ${vehicle.status}, must be Available` };

    // Validate driver
    const driver = trip.driver!;
    if (driver.status !== 'Available') throw { statusCode: 400, message: `Driver is ${driver.status}, must be Available` };
    if (driver.status === 'Suspended' as any) throw { statusCode: 400, message: 'Suspended drivers cannot be assigned' };
    if (new Date(driver.licenseExpiryDate) < new Date()) throw { statusCode: 400, message: 'Driver license has expired' };

    // Validate cargo
    if (trip.cargoWeightKg > vehicle.maxLoadCapacityKg) {
      throw {
        statusCode: 400,
        message: `Cargo weight (${trip.cargoWeightKg} kg) exceeds vehicle capacity (${vehicle.maxLoadCapacityKg} kg)`,
      };
    }

    // Transaction: update trip + vehicle + driver
    return prisma.$transaction([
      prisma.trip.update({
        where: { id },
        data: { status: 'Dispatched', dispatchedAt: new Date() },
        include: { vehicle: true, driver: true },
      }),
      prisma.vehicle.update({ where: { id: trip.vehicleId! }, data: { status: 'On_Trip' } }),
      prisma.driver.update({ where: { id: trip.driverId! }, data: { status: 'On_Trip' } }),
    ]);
  }

  async complete(id: string, data: { actualDistanceKm: number; fuelConsumedLiters: number; finalOdometerKm: number; fuelCost?: number }, userId: string) {
    const trip = await prisma.trip.findUnique({
      where: { id },
      include: { vehicle: true, driver: true },
    });

    if (!trip) throw { statusCode: 404, message: 'Trip not found' };
    if (trip.status !== 'Dispatched') throw { statusCode: 400, message: 'Only dispatched trips can be completed' };

    const fuelCost = data.fuelCost || data.fuelConsumedLiters * 100; // Default ₹100/liter if not specified

    // Transaction: update trip + vehicle + driver + create fuel log
    return prisma.$transaction([
      prisma.trip.update({
        where: { id },
        data: {
          status: 'Completed',
          actualDistanceKm: data.actualDistanceKm,
          fuelConsumedLiters: data.fuelConsumedLiters,
          finalOdometerKm: data.finalOdometerKm,
          completedAt: new Date(),
        },
        include: { vehicle: true, driver: true },
      }),
      prisma.vehicle.update({
        where: { id: trip.vehicleId! },
        data: { status: 'Available', odometerKm: data.finalOdometerKm },
      }),
      prisma.driver.update({ where: { id: trip.driverId! }, data: { status: 'Available' } }),
      prisma.fuelLog.create({
        data: {
          vehicleId: trip.vehicleId!,
          tripId: trip.id,
          liters: data.fuelConsumedLiters,
          cost: fuelCost,
          fuelDate: new Date(),
          createdById: userId,
        },
      }),
    ]);
  }

  async cancel(id: string) {
    const trip = await prisma.trip.findUnique({
      where: { id },
      include: { vehicle: true, driver: true },
    });

    if (!trip) throw { statusCode: 404, message: 'Trip not found' };
    if (trip.status === 'Completed' || trip.status === 'Cancelled') {
      throw { statusCode: 400, message: 'Trip is already completed or cancelled' };
    }

    const operations: any[] = [
      prisma.trip.update({
        where: { id },
        data: { status: 'Cancelled', cancelledAt: new Date() },
        include: { vehicle: true, driver: true },
      }),
    ];

    // If dispatched, restore vehicle and driver
    if (trip.status === 'Dispatched') {
      if (trip.vehicleId) {
        operations.push(prisma.vehicle.update({ where: { id: trip.vehicleId }, data: { status: 'Available' } }));
      }
      if (trip.driverId) {
        operations.push(prisma.driver.update({ where: { id: trip.driverId }, data: { status: 'Available' } }));
      }
    }

    return prisma.$transaction(operations);
  }
}

export const tripService = new TripService();
