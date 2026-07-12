import { Router } from 'express';
import { getTrips, getTrip, createTrip, dispatchTrip, completeTrip, cancelTrip } from '../controllers/trip.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validate.middleware';
import { createTripSchema, completeTripSchema } from '../validators/trip.validator';

const router = Router();

router.use(authenticate);

router.get('/', getTrips);
router.get('/:id', getTrip);
router.post('/', authorizeRoles('dispatcher', 'fleet_manager'), validate(createTripSchema), createTrip);
router.post('/:id/dispatch', authorizeRoles('dispatcher', 'fleet_manager'), dispatchTrip);
router.post('/:id/complete', authorizeRoles('dispatcher', 'fleet_manager'), validate(completeTripSchema), completeTrip);
router.post('/:id/cancel', authorizeRoles('dispatcher', 'fleet_manager'), cancelTrip);

export default router;
