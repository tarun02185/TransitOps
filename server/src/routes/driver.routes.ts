import { Router } from 'express';
import { getDrivers, getDriver, getAvailableDrivers, createDriver, updateDriver, deleteDriver } from '../controllers/driver.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';
import { validate } from '../middleware/validate.middleware';
import { createDriverSchema, updateDriverSchema } from '../validators/driver.validator';

const router = Router();

router.use(authenticate);

router.get('/', authorize('drivers', 'read'), getDrivers);
router.get('/available', authorize('drivers', 'read'), getAvailableDrivers);
router.get('/:id', authorize('drivers', 'read'), getDriver);
router.post('/', authorize('drivers', 'full'), validate(createDriverSchema), createDriver);
router.put('/:id', authorize('drivers', 'full'), validate(updateDriverSchema), updateDriver);
router.delete('/:id', authorize('drivers', 'full'), deleteDriver);

export default router;
