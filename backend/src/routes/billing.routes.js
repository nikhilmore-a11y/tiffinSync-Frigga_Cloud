import { Router } from 'express';
import { getMine, getVendor } from '../controllers/billing.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorizeRoles from '../middleware/authorizeRoles.js';
import validate from '../validators/validate.js';
import { monthQuerySchema } from '../validators/meal.validator.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(authenticate);
router.get('/me', authorizeRoles(ROLES.STUDENT), validate(monthQuerySchema, 'query'), getMine);
router.get('/vendor', authorizeRoles(ROLES.VENDOR), validate(monthQuerySchema, 'query'), getVendor);

export default router;
