import { Router } from 'express';
import { create, getMine, regenerateCode, updateMine } from '../controllers/mess.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorizeRoles from '../middleware/authorizeRoles.js';
import validate from '../validators/validate.js';
import { createMessSchema, updateMessSchema } from '../validators/mess.validator.js';
import { emptyQuerySchema } from '../validators/meal.validator.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(authenticate, authorizeRoles(ROLES.VENDOR));
router.post('/', validate(emptyQuerySchema, 'query'), validate(createMessSchema), create);
router.get('/mine', validate(emptyQuerySchema, 'query'), getMine);
router.patch('/mine', validate(emptyQuerySchema, 'query'), validate(updateMessSchema), updateMine);
router.post('/mine/invite-code/regenerate', validate(emptyQuerySchema, 'query'), regenerateCode);

export default router;
