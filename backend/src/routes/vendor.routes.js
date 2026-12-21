import { Router } from 'express';
import {
  getHeadcount,
  getMealStudents,
  getStudents,
  removeStudent,
} from '../controllers/vendor.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorizeRoles from '../middleware/authorizeRoles.js';
import validate from '../validators/validate.js';
import { subscriptionIdSchema } from '../validators/mess.validator.js';
import {
  emptyQuerySchema,
  headcountQuerySchema,
  mealDateAndTypeParamsSchema,
} from '../validators/meal.validator.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(authenticate, authorizeRoles(ROLES.VENDOR));
router.get('/students', validate(emptyQuerySchema, 'query'), getStudents);
router.delete('/students/:subscriptionId', validate(emptyQuerySchema, 'query'), validate(subscriptionIdSchema, 'params'), removeStudent);
router.get('/headcount', validate(headcountQuerySchema, 'query'), getHeadcount);
router.get('/meals/:date/:mealType/students', validate(mealDateAndTypeParamsSchema, 'params'), getMealStudents);

export default router;
