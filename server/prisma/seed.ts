import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.expense.deleteMany();
  await prisma.fuelLog.deleteMany();
  await prisma.maintenanceLog.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.user.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.role.deleteMany();

  // 1. Create roles
  const roles = await Promise.all([
    prisma.role.create({ data: { name: 'fleet_manager', description: 'Oversees fleet assets, maintenance, vehicle lifecycle' } }),
    prisma.role.create({ data: { name: 'dispatcher', description: 'Creates trips, assigns vehicles and drivers' } }),
    prisma.role.create({ data: { name: 'safety_officer', description: 'Ensures driver compliance, tracks license validity' } }),
    prisma.role.create({ data: { name: 'financial_analyst', description: 'Reviews expenses, fuel consumption, profitability' } }),
  ]);

  const [fleetManagerRole, dispatcherRole, safetyOfficerRole, financialAnalystRole] = roles;

  // 2. Create users (password: "password123" for all)
  const passwordHash = await bcrypt.hash('password123', 12);

  const users = await Promise.all([
    prisma.user.create({
      data: { email: 'fleet@transitops.in', passwordHash, fullName: 'Raven Kumar', roleId: fleetManagerRole.id },
    }),
    prisma.user.create({
      data: { email: 'dispatch@transitops.in', passwordHash, fullName: 'Arjun Singh', roleId: dispatcherRole.id },
    }),
    prisma.user.create({
      data: { email: 'safety@transitops.in', passwordHash, fullName: 'Meera Patel', roleId: safetyOfficerRole.id },
    }),
    prisma.user.create({
      data: { email: 'finance@transitops.in', passwordHash, fullName: 'Vikram Sharma', roleId: financialAnalystRole.id },
    }),
  ]);

  const [fleetManager, dispatcher] = users;

  // 3. Create vehicles
  const vehicles = await Promise.all([
    prisma.vehicle.create({
      data: {
        registrationNumber: 'GJ01AB4521', nameModel: 'VAN-05', type: 'Van',
        maxLoadCapacityKg: 500, odometerKm: 74000, acquisitionCost: 620000,
        status: 'Available', region: 'Gandhinagar', createdById: fleetManager.id,
      },
    }),
    prisma.vehicle.create({
      data: {
        registrationNumber: 'GJ01AB9987', nameModel: 'TRUCK-11', type: 'Truck',
        maxLoadCapacityKg: 5000, odometerKm: 182000, acquisitionCost: 2450000,
        status: 'Available', region: 'Ahmedabad', createdById: fleetManager.id,
      },
    }),
    prisma.vehicle.create({
      data: {
        registrationNumber: 'GJ01AB1120', nameModel: 'MINI-03', type: 'Mini',
        maxLoadCapacityKg: 1000, odometerKm: 66000, acquisitionCost: 410000,
        status: 'Available', region: 'Gandhinagar', createdById: fleetManager.id,
      },
    }),
    prisma.vehicle.create({
      data: {
        registrationNumber: 'GJ01AB0087', nameModel: 'VAN-09', type: 'Van',
        maxLoadCapacityKg: 750, odometerKm: 241900, acquisitionCost: 590000,
        status: 'Retired', region: 'Surat', createdById: fleetManager.id,
      },
    }),
    prisma.vehicle.create({
      data: {
        registrationNumber: 'GJ01AB3345', nameModel: 'TRUCK-04', type: 'Truck',
        maxLoadCapacityKg: 8000, odometerKm: 95000, acquisitionCost: 3200000,
        status: 'Available', region: 'Vadodara', createdById: fleetManager.id,
      },
    }),
  ]);

  // 4. Create drivers
  const drivers = await Promise.all([
    prisma.driver.create({
      data: {
        name: 'Alex', licenseNumber: 'DL-88213', licenseCategory: 'LMV',
        licenseExpiryDate: new Date('2028-12-31'), contactNumber: '9876500001',
        safetyScore: 96, tripCompliancePct: 96, status: 'Available',
        createdById: fleetManager.id,
      },
    }),
    prisma.driver.create({
      data: {
        name: 'John', licenseNumber: 'DL-44120', licenseCategory: 'HMV',
        licenseExpiryDate: new Date('2025-03-15'), contactNumber: '9822000002',
        safetyScore: 81, tripCompliancePct: 81, status: 'Suspended',
        createdById: fleetManager.id,
      },
    }),
    prisma.driver.create({
      data: {
        name: 'Priya', licenseNumber: 'DL-77031', licenseCategory: 'LMV',
        licenseExpiryDate: new Date('2027-08-20'), contactNumber: '9910000003',
        safetyScore: 99, tripCompliancePct: 99, status: 'Available',
        createdById: fleetManager.id,
      },
    }),
    prisma.driver.create({
      data: {
        name: 'Suresh', licenseNumber: 'DL-40045', licenseCategory: 'HMV',
        licenseExpiryDate: new Date('2027-01-10'), contactNumber: '9744000004',
        safetyScore: 88, tripCompliancePct: 88, status: 'Available',
        createdById: fleetManager.id,
      },
    }),
  ]);

  // 5. Create trips
  const trips = await Promise.all([
    prisma.trip.create({
      data: {
        tripCode: 'TR001', source: 'Gandhinagar Depot', destination: 'Ahmedabad Hub',
        vehicleId: vehicles[0].id, driverId: drivers[0].id,
        cargoWeightKg: 450, plannedDistanceKm: 45, status: 'Completed',
        actualDistanceKm: 48, fuelConsumedLiters: 12, finalOdometerKm: 74048,
        revenue: 5000, dispatchedAt: new Date('2026-07-10T08:00:00Z'),
        completedAt: new Date('2026-07-10T14:00:00Z'), createdById: dispatcher.id,
      },
    }),
    prisma.trip.create({
      data: {
        tripCode: 'TR002', source: 'Vatva Industrial Area', destination: 'Sanand Warehouse',
        vehicleId: vehicles[4].id, driverId: drivers[3].id,
        cargoWeightKg: 3000, plannedDistanceKm: 35, status: 'Draft',
        revenue: 8000, createdById: dispatcher.id,
      },
    }),
    prisma.trip.create({
      data: {
        tripCode: 'TR003', source: 'Mansa', destination: 'Kalol Depot',
        cargoWeightKg: 200, plannedDistanceKm: 60, status: 'Cancelled',
        cancelledAt: new Date('2026-07-11T10:00:00Z'), createdById: dispatcher.id,
      },
    }),
  ]);

  // 6. Create maintenance logs
  await Promise.all([
    prisma.maintenanceLog.create({
      data: {
        vehicleId: vehicles[0].id, serviceType: 'Oil Change', cost: 2500,
        serviceDate: new Date('2026-07-07'), status: 'Completed',
        completedAt: new Date('2026-07-08'), createdById: fleetManager.id,
      },
    }),
    prisma.maintenanceLog.create({
      data: {
        vehicleId: vehicles[1].id, serviceType: 'Engine Repair', cost: 18000,
        serviceDate: new Date('2026-07-09'), status: 'Completed',
        completedAt: new Date('2026-07-11'), createdById: fleetManager.id,
      },
    }),
    prisma.maintenanceLog.create({
      data: {
        vehicleId: vehicles[2].id, serviceType: 'Tyre Replace', cost: 6200,
        serviceDate: new Date('2026-07-11'), status: 'Active',
        createdById: fleetManager.id,
      },
    }),
  ]);

  // Set MINI-03 to In Shop (active maintenance)
  await prisma.vehicle.update({ where: { id: vehicles[2].id }, data: { status: 'In_Shop' } });

  // 7. Create fuel logs
  await Promise.all([
    prisma.fuelLog.create({
      data: {
        vehicleId: vehicles[0].id, tripId: trips[0].id,
        liters: 42, cost: 3150, fuelDate: new Date('2026-07-05'),
        createdById: fleetManager.id,
      },
    }),
    prisma.fuelLog.create({
      data: {
        vehicleId: vehicles[1].id,
        liters: 110, cost: 8400, fuelDate: new Date('2026-07-06'),
        createdById: fleetManager.id,
      },
    }),
    prisma.fuelLog.create({
      data: {
        vehicleId: vehicles[2].id,
        liters: 28, cost: 2050, fuelDate: new Date('2026-07-06'),
        createdById: fleetManager.id,
      },
    }),
  ]);

  // 8. Create expenses
  await Promise.all([
    prisma.expense.create({
      data: {
        tripId: trips[0].id, vehicleId: vehicles[0].id,
        tollCost: 120, otherCost: 0, maintenanceCost: 0,
        description: 'Highway toll', createdById: fleetManager.id,
      },
    }),
    prisma.expense.create({
      data: {
        tripId: null, vehicleId: vehicles[1].id,
        tollCost: 340, otherCost: 150, maintenanceCost: 18000,
        description: 'Engine repair + tolls', createdById: fleetManager.id,
      },
    }),
  ]);

  // 9. Create settings
  await Promise.all([
    prisma.setting.create({ data: { key: 'depot_name', value: 'Gandhinagar Depot GJ4' } }),
    prisma.setting.create({ data: { key: 'currency', value: 'INR (₹)' } }),
    prisma.setting.create({ data: { key: 'distance_unit', value: 'Kilometers' } }),
  ]);

  console.log('✅ Seed completed successfully!');
  console.log('\n📋 Login Credentials (password: password123):');
  console.log('   Fleet Manager:     fleet@transitops.in');
  console.log('   Dispatcher:        dispatch@transitops.in');
  console.log('   Safety Officer:    safety@transitops.in');
  console.log('   Financial Analyst: finance@transitops.in');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
