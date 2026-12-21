import { Router } from 'express';
import { getStudents, removeStudent } from '../controllers/vendor.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorizeRoles from '../middleware/authorizeRoles.js';
import validate from '../validators/validate.js';
import { subscriptionIdSchema } from '../validators/mess.validator.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(authenticate, authorizeRoles(ROLES.VENDOR));
router.get('/students', getStudents);
router.delete('/students/:subscriptionId', validate(subscriptionIdSchema, 'params'), removeStudent);

export default router;
