import prisma from '../utils/prisma';

export class AnalyticsService {
  async getSummary() {
    const [vehicles, drivers, trips, fuelLogs, maintenanceLogs] = await Promise.all([
      prisma.vehicle.findMany(),
      prisma.driver.findMany(),
      prisma.trip.findMany({ where: { status: 'Completed' }, include: { vehicle: true } }),
      prisma.fuelLog.findMany(),
      prisma.maintenanceLog.findMany(),
    ]);

    const totalFuelCost = fuelLogs.reduce((sum, f) => sum + f.cost, 0);
    const totalMaintenanceCost = maintenanceLogs.reduce((sum, m) => sum + m.cost, 0);
    const totalDistance = trips.reduce((sum, t) => sum + (t.actualDistanceKm || 0), 0);
    const totalFuelLiters = fuelLogs.reduce((sum, f) => sum + f.liters, 0);

    const fuelEfficiency = totalFuelLiters > 0 ? +(totalDistance / totalFuelLiters).toFixed(1) : 0;
    const activeVehicles = vehicles.filter(v => v.status !== 'Retired');
    const onTripVehicles = vehicles.filter(v => v.status === 'On_Trip');
    const fleetUtilization = activeVehicles.length > 0
      ? +((onTripVehicles.length / activeVehicles.length) * 100).toFixed(0)
      : 0;
    const operationalCost = totalFuelCost + totalMaintenanceCost;

    // Vehicle ROI
    const totalAcquisitionCost = vehicles.reduce((sum, v) => sum + v.acquisitionCost, 0);
    const totalRevenue = trips.reduce((sum, t) => sum + (t.revenue || 0), 0);
    const vehicleRoi = totalAcquisitionCost > 0
      ? +(((totalRevenue - operationalCost) / totalAcquisitionCost) * 100).toFixed(1)
      : 0;

    return {
      fuelEfficiency,
      fleetUtilization,
      operationalCost,
      vehicleRoi,
    };
  }

  async getRevenueChart() {
    const trips = await prisma.trip.findMany({
      where: { status: 'Completed' },
      orderBy: { completedAt: 'asc' },
    });

    // Group by month
    const monthlyData: Record<string, number> = {};
    trips.forEach(trip => {
      if (trip.completedAt) {
        const key = `${trip.completedAt.getFullYear()}-${String(trip.completedAt.getMonth() + 1).padStart(2, '0')}`;
        monthlyData[key] = (monthlyData[key] || 0) + (trip.revenue || 0);
      }
    });

    return Object.entries(monthlyData).map(([month, revenue]) => ({ month, revenue }));
  }

  async getCostliestVehicles() {
    const vehicles = await prisma.vehicle.findMany();
    const fuelLogs = await prisma.fuelLog.findMany();
    const maintenanceLogs = await prisma.maintenanceLog.findMany();

    const costMap: Record<string, { vehicle: string; cost: number }> = {};
    vehicles.forEach(v => { costMap[v.id] = { vehicle: v.nameModel, cost: 0 }; });
    fuelLogs.forEach(f => { if (costMap[f.vehicleId]) costMap[f.vehicleId].cost += f.cost; });
    maintenanceLogs.forEach(m => { if (costMap[m.vehicleId]) costMap[m.vehicleId].cost += m.cost; });

    return Object.values(costMap)
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 5);
  }
}

export const analyticsService = new AnalyticsService();
