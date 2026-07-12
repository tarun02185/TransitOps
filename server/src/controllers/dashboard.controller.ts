import { Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getDashboard(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const [vehicles, drivers, trips] = await Promise.all([
      prisma.vehicle.findMany(),
      prisma.driver.findMany(),
      prisma.trip.findMany({
        include: { vehicle: true, driver: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    const activeVehicles = vehicles.filter(v => v.status !== 'Retired').length;
    const availableVehicles = vehicles.filter(v => v.status === 'Available').length;
    const inMaintenance = vehicles.filter(v => v.status === 'In_Shop').length;
    const activeTrips = trips.filter(t => t.status === 'Dispatched').length;
    const pendingTrips = trips.filter(t => t.status === 'Draft').length;
    const driversOnDuty = drivers.filter(d => d.status === 'On_Trip').length;
    const nonRetiredVehicles = vehicles.filter(v => v.status !== 'Retired').length;
    const onTripVehicles = vehicles.filter(v => v.status === 'On_Trip').length;
    const fleetUtilization = nonRetiredVehicles > 0
      ? Math.round((onTripVehicles / nonRetiredVehicles) * 100)
      : 0;

    const vehicleStatusCounts = {
      Available: availableVehicles,
      'On Trip': onTripVehicles,
      'In Shop': inMaintenance,
      Retired: vehicles.filter(v => v.status === 'Retired').length,
    };

    sendSuccess(res, {
      kpis: {
        activeVehicles,
        availableVehicles,
        inMaintenance,
        activeTrips,
        pendingTrips,
        driversOnDuty,
        fleetUtilization,
      },
      recentTrips: trips.slice(0, 5).map(t => ({
        id: t.id,
        tripCode: t.tripCode,
        vehicle: t.vehicle?.nameModel || '—',
        driver: t.driver?.name || '—',
        status: t.status,
        eta: t.eta || '—',
        route: `${t.source} → ${t.destination}`,
      })),
      vehicleStatusCounts,
    });
  } catch (error) { next(error); }
}
