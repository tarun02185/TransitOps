import { Router } from 'express';
import { getVehicles, getVehicle, getAvailableVehicles, createVehicle, updateVehicle, deleteVehicle } from '../controllers/vehicle.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validate.middleware';
import { createVehicleSchema, updateVehicleSchema } from '../validators/vehicle.validator';

const router = Router();

router.use(authenticate);

router.get('/', getVehicles);
router.get('/available', getAvailableVehicles);
router.get('/:id', getVehicle);
router.post('/', authorizeRoles('fleet_manager'), validate(createVehicleSchema), createVehicle);
router.put('/:id', authorizeRoles('fleet_manager'), validate(updateVehicleSchema), updateVehicle);

export default router;
