import { Router } from 'express';
import {
  getResponseHistory,
  getSchedules,
  getUpcoming,
  putResponse,
  putSchedule,
} from '../controllers/meal.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorizeRoles from '../middleware/authorizeRoles.js';
import validate from '../validators/validate.js';
import {
  emptyQuerySchema,
  historyQuerySchema,
  mealScheduleSchema,
  mealTypeParamsSchema,
  responseBodySchema,
  responseParamsSchema,
  upcomingQuerySchema,
} from '../validators/meal.validator.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(authenticate);
router.get('/schedule', validate(emptyQuerySchema, 'query'), getSchedules);
router.put(
  '/schedule/:mealType',
  authorizeRoles(ROLES.VENDOR),
  validate(mealTypeParamsSchema, 'params'),
  validate(mealScheduleSchema),
  putSchedule,
);
router.get(
  '/upcoming',
  authorizeRoles(ROLES.STUDENT),
  validate(upcomingQuerySchema, 'query'),
  getUpcoming,
);
router.put(
  '/responses/:date/:mealType',
  authorizeRoles(ROLES.STUDENT),
  validate(responseParamsSchema, 'params'),
  validate(responseBodySchema),
  putResponse,
);
router.get(
  '/responses/history',
  authorizeRoles(ROLES.STUDENT),
  validate(historyQuerySchema, 'query'),
  getResponseHistory,
);

export default router;
