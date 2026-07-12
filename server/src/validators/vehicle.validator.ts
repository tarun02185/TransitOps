import { z } from 'zod';

export const createVehicleSchema = z.object({
  registrationNumber: z.string().min(1, 'Registration number is required'),
  nameModel: z.string().min(1, 'Vehicle name/model is required'),
  type: z.enum(['Van', 'Truck', 'Mini', 'Bus']),
  maxLoadCapacityKg: z.number().positive('Capacity must be positive'),
  odometerKm: z.number().min(0).default(0),
  acquisitionCost: z.number().positive('Acquisition cost must be positive'),
  status: z.enum(['Available', 'On Trip', 'In Shop', 'Retired']).default('Available'),
  region: z.string().optional(),
});

export const updateVehicleSchema = createVehicleSchema.partial();

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
