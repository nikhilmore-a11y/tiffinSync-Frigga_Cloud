import { Router } from 'express';
import { create, getMine, regenerateCode, updateMine } from '../controllers/mess.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorizeRoles from '../middleware/authorizeRoles.js';
import validate from '../validators/validate.js';
import { createMessSchema, updateMessSchema } from '../validators/mess.validator.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(authenticate, authorizeRoles(ROLES.VENDOR));
router.post('/', validate(createMessSchema), create);
router.get('/mine', getMine);
router.patch('/mine', validate(updateMessSchema), updateMine);
router.post('/mine/invite-code/regenerate', regenerateCode);

export default router;
