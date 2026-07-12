import { Router } from 'express';
import { getTrips, getTrip, createTrip, dispatchTrip, completeTrip, cancelTrip } from '../controllers/trip.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validate.middleware';
import { createTripSchema, completeTripSchema } from '../validators/trip.validator';

const router = Router();

router.use(authenticate);

router.get('/', authorize('trips', 'read'), getTrips);
router.get('/:id', authorize('trips', 'read'), getTrip);
router.post('/', authorize('trips', 'full'), validate(createTripSchema), createTrip);
router.post('/:id/dispatch', authorize('trips', 'full'), dispatchTrip);
router.post('/:id/complete', authorize('trips', 'full'), validate(completeTripSchema), completeTrip);
router.post('/:id/cancel', authorize('trips', 'full'), cancelTrip);

export default router;
