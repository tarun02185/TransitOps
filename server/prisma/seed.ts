import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function randomDate(start: Date, end: Date) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function main() {
  console.log('🌱 Seeding database with expanded synthetic data...');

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

  // 2. Create users
  const passwordHash = await bcrypt.hash('password123', 12);
  const users = await Promise.all([
    prisma.user.create({ data: { email: 'fleet@transitops.in', passwordHash, fullName: 'Arjun Mehta', roleId: fleetManagerRole.id } }),
    prisma.user.create({ data: { email: 'dispatch@transitops.in', passwordHash, fullName: 'Arjun Singh', roleId: dispatcherRole.id } }),
    prisma.user.create({ data: { email: 'safety@transitops.in', passwordHash, fullName: 'Meera Patel', roleId: safetyOfficerRole.id } }),
    prisma.user.create({ data: { email: 'finance@transitops.in', passwordHash, fullName: 'Vikram Sharma', roleId: financialAnalystRole.id } }),
  ]);
  const [fleetManager, dispatcher] = users;

  // 3. Generate 30 Vehicles
  const vehicleTypes = ['Van', 'Truck', 'Mini', 'Bus'];
  const regions = ['Gandhinagar', 'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'];
  const generatedVehicles = [];

  for (let i = 1; i <= 30; i++) {
    const type = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
    const capacity = type === 'Truck' ? Math.floor(Math.random() * 5000 + 4000) : Math.floor(Math.random() * 1500 + 500);
    const cost = type === 'Truck' ? Math.floor(Math.random() * 2000000 + 1500000) : Math.floor(Math.random() * 500000 + 400000);
    
    // Make 2 vehicles 'In Shop' and 3 'Retired', rest 'Available'
    let status = 'Available';
    if (i === 12 || i === 25) status = 'In_Shop';
    if (i === 5 || i === 18 || i === 29) status = 'Retired';

    generatedVehicles.push(await prisma.vehicle.create({
      data: {
        registrationNumber: `GJ${String(Math.floor(Math.random() * 90) + 10).padStart(2, '0')}AB${String(Math.floor(Math.random() * 9000) + 1000)}`,
        nameModel: `${type.toUpperCase()}-${String(i).padStart(2, '0')}`,
        type: type,
        maxLoadCapacityKg: capacity,
        odometerKm: Math.floor(Math.random() * 200000 + 10000),
        acquisitionCost: cost,
        status: status as any,
        region: regions[Math.floor(Math.random() * regions.length)],
        createdById: fleetManager.id,
      },
    }));
  }

  // 4. Generate 20 Drivers
  const firstNames = ['Amit', 'Raj', 'Sanjay', 'Mukesh', 'Ramesh', 'Suresh', 'Dinesh', 'Vinod', 'Anil', 'Sunil', 'Vijay', 'Rahul', 'Kiran', 'Nitin', 'Prakash', 'Deepak', 'Ganesh', 'Kishore', 'Mohan', 'Hari'];
  const generatedDrivers = [];

  for (let i = 0; i < 20; i++) {
    let status = 'Available';
    if (i === 3 || i === 14) status = 'Suspended';
    if (i === 7 || i === 11) status = 'Off_Duty';

    generatedDrivers.push(await prisma.driver.create({
      data: {
        name: firstNames[i],
        licenseNumber: `DL-${String(Math.floor(Math.random() * 90000) + 10000)}`,
        licenseCategory: Math.random() > 0.5 ? 'LMV' : 'HMV',
        licenseExpiryDate: randomDate(new Date('2024-01-01'), new Date('2029-12-31')),
        contactNumber: `9${String(Math.floor(Math.random() * 900000000) + 100000000)}`,
        safetyScore: Math.floor(Math.random() * 30 + 70), // 70 to 100
        tripCompliancePct: Math.floor(Math.random() * 20 + 80), // 80 to 100
        status: status as any,
        createdById: fleetManager.id,
      },
    }));
  }

  // 5. Generate 40 Trips (Spread over last 3 months)
  const locations = ['Gandhinagar Depot', 'Ahmedabad Hub', 'Sanand Warehouse', 'Vatva Industrial Area', 'Surat Central', 'Vadodara Terminal', 'Rajkot Hub', 'Mansa', 'Kalol Depot'];
  const generatedTrips = [];
  
  const now = new Date();
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(now.getMonth() - 3);

  for (let i = 1; i <= 40; i++) {
    const v = generatedVehicles[Math.floor(Math.random() * generatedVehicles.length)];
    const d = generatedDrivers[Math.floor(Math.random() * generatedDrivers.length)];
    
    // Status distribution
    const rand = Math.random();
    let status = 'Completed';
    if (rand > 0.9) status = 'Draft';
    else if (rand > 0.8) status = 'Cancelled';
    
    const plannedDistance = Math.floor(Math.random() * 300 + 20);
    const cargoWeight = Math.floor(Math.random() * (v.maxLoadCapacityKg - 100) + 50);
    const revenue = plannedDistance * (Math.floor(Math.random() * 50 + 100)); // ₹100-150 per km
    
    const dispatchedDate = randomDate(threeMonthsAgo, now);
    const completedDate = new Date(dispatchedDate.getTime() + (Math.random() * 12 + 2) * 60 * 60 * 1000); // 2-14 hours later

    generatedTrips.push(await prisma.trip.create({
      data: {
        tripCode: `TR${String(i).padStart(3, '0')}`,
        source: locations[Math.floor(Math.random() * locations.length)],
        destination: locations[Math.floor(Math.random() * locations.length)],
        vehicleId: status !== 'Draft' ? v.id : null,
        driverId: status !== 'Draft' ? d.id : null,
        cargoWeightKg: cargoWeight,
        plannedDistanceKm: plannedDistance,
        actualDistanceKm: status === 'Completed' ? plannedDistance + Math.floor(Math.random() * 20 - 5) : null,
        fuelConsumedLiters: status === 'Completed' ? Math.floor(plannedDistance / (Math.random() * 4 + 4)) : null, // 4-8 kmpl
        finalOdometerKm: status === 'Completed' ? v.odometerKm + plannedDistance : null,
        status: status as any,
        revenue: status === 'Completed' ? revenue : null,
        dispatchedAt: (status === 'Completed' || status === 'Cancelled') ? dispatchedDate : null,
        completedAt: status === 'Completed' ? completedDate : null,
        cancelledAt: status === 'Cancelled' ? completedDate : null,
        createdById: dispatcher.id,
      },
    }));
  }

  // 6. Generate 20 Fuel Logs
  for (let i = 0; i < 20; i++) {
    const trip = generatedTrips.filter(t => t.status === 'Completed')[Math.floor(Math.random() * generatedTrips.filter(t => t.status === 'Completed').length)];
    if (!trip) continue;
    
    const liters = trip.fuelConsumedLiters || Math.floor(Math.random() * 100 + 20);
    await prisma.fuelLog.create({
      data: {
        vehicleId: trip.vehicleId!,
        tripId: trip.id,
        liters: liters,
        cost: liters * 95, // ~95 rupees per liter
        fuelDate: trip.completedAt || new Date(),
        createdById: fleetManager.id,
      },
    });
  }

  // 7. Generate 15 Maintenance Logs
  const services = ['Oil Change', 'Engine Repair', 'Tyre Replace', 'Brake Service', 'Battery Replacement', 'Full Service'];
  for (let i = 0; i < 15; i++) {
    const v = generatedVehicles[Math.floor(Math.random() * generatedVehicles.length)];
    const sType = services[Math.floor(Math.random() * services.length)];
    const cost = Math.floor(Math.random() * 15000 + 2000);
    const serviceDate = randomDate(threeMonthsAgo, now);
    
    let status = 'Completed';
    if (v.status === 'In_Shop') status = 'Active';

    await prisma.maintenanceLog.create({
      data: {
        vehicleId: v.id,
        serviceType: sType,
        cost: cost,
        serviceDate: serviceDate,
        status: status as any,
        completedAt: status === 'Completed' ? new Date(serviceDate.getTime() + 2 * 24 * 60 * 60 * 1000) : null,
        createdById: fleetManager.id,
      },
    });
  }

  // 8. Generate 10 Expenses
  const expDesc = ['Highway toll', 'State entry tax', 'Driver accommodation', 'Minor repair on road', 'Parking fee', 'Weighbridge charge'];
  for (let i = 0; i < 10; i++) {
    const trip = generatedTrips.filter(t => t.status === 'Completed')[Math.floor(Math.random() * generatedTrips.filter(t => t.status === 'Completed').length)];
    if (!trip) continue;

    await prisma.expense.create({
      data: {
        tripId: trip.id,
        vehicleId: trip.vehicleId!,
        tollCost: Math.floor(Math.random() * 1000 + 100),
        otherCost: Math.floor(Math.random() * 2000),
        maintenanceCost: Math.random() > 0.8 ? Math.floor(Math.random() * 5000) : 0,
        description: expDesc[Math.floor(Math.random() * expDesc.length)],
        createdById: fleetManager.id,
      },
    });
  }

  // 9. Create settings
  await Promise.all([
    prisma.setting.create({ data: { key: 'depot_name', value: 'National Transit Hub' } }),
    prisma.setting.create({ data: { key: 'currency', value: 'INR (₹)' } }),
    prisma.setting.create({ data: { key: 'distance_unit', value: 'Kilometers' } }),
  ]);

  console.log('✅ Expanded Seed completed successfully!');
  console.log('\n📋 Login Credentials (password: password123):');
  console.log('   Fleet Manager:     fleet@transitops.in');
  console.log('   Dispatcher:        dispatch@transitops.in');
  console.log('   Safety Officer:    safety@transitops.in');
  console.log('   Financial Analyst: finance@transitops.in');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
