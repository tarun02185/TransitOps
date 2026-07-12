import { Router } from 'express';
import { getDrivers, getDriver, getAvailableDrivers, createDriver, updateDriver, deleteDriver } from '../controllers/driver.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validate.middleware';
import { createDriverSchema, updateDriverSchema } from '../validators/driver.validator';

const router = Router();

router.use(authenticate);

router.get('/', getDrivers);
router.get('/available', getAvailableDrivers);
router.get('/:id', getDriver);
router.post('/', authorizeRoles('fleet_manager'), validate(createDriverSchema), createDriver);
router.put('/:id', authorizeRoles('fleet_manager', 'safety_officer'), validate(updateDriverSchema), updateDriver);

export default router;
