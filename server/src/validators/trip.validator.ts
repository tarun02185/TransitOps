import { z } from 'zod';

export const createTripSchema = z.object({
  source: z.string().min(1, 'Source is required'),
  destination: z.string().min(1, 'Destination is required'),
  vehicleId: z.string().optional(),
  driverId: z.string().optional(),
  cargoWeightKg: z.number().positive('Cargo weight must be positive'),
  plannedDistanceKm: z.number().positive('Planned distance must be positive'),
  eta: z.string().optional(),
  notes: z.string().optional(),
  revenue: z.number().optional(),
});

export const completeTripSchema = z.object({
  actualDistanceKm: z.number().positive('Actual distance is required'),
  fuelConsumedLiters: z.number().positive('Fuel consumed is required'),
  finalOdometerKm: z.number().positive('Final odometer is required'),
  fuelCost: z.number().positive().optional(),
});

export type CreateTripInput = z.infer<typeof createTripSchema>;
export type CompleteTripInput = z.infer<typeof completeTripSchema>;
