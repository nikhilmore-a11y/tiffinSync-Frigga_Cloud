import { Router } from 'express';
import { cancelMine, getMine, join } from '../controllers/subscription.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorizeRoles from '../middleware/authorizeRoles.js';
import validate from '../validators/validate.js';
import { joinMessSchema } from '../validators/subscription.validator.js';
import { emptyQuerySchema } from '../validators/meal.validator.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(authenticate, authorizeRoles(ROLES.STUDENT));
router.post('/join', validate(emptyQuerySchema, 'query'), validate(joinMessSchema), join);
router.get('/mine', validate(emptyQuerySchema, 'query'), getMine);
router.delete('/mine', validate(emptyQuerySchema, 'query'), cancelMine);

export default router;
