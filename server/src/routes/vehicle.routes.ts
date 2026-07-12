import { Router } from 'express';
import { getVehicles, getVehicle, getAvailableVehicles, createVehicle, updateVehicle, deleteVehicle } from '../controllers/vehicle.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validate.middleware';
import { createVehicleSchema, updateVehicleSchema } from '../validators/vehicle.validator';

const router = Router();

router.use(authenticate);

router.get('/', authorize('vehicles', 'read'), getVehicles);
router.get('/available', authorize('vehicles', 'read'), getAvailableVehicles);
router.get('/:id', authorize('vehicles', 'read'), getVehicle);
router.post('/', authorize('vehicles', 'full'), validate(createVehicleSchema), createVehicle);
router.put('/:id', authorize('vehicles', 'full'), validate(updateVehicleSchema), updateVehicle);
router.delete('/:id', authorize('vehicles', 'full'), deleteVehicle);

export default router;
