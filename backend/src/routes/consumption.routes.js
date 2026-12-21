import { Router } from 'express';
import { create, createBulk, list, update } from '../controllers/consumption.controller.js';
import authenticate from '../middleware/authenticate.js';
import authorizeRoles from '../middleware/authorizeRoles.js';
import validate from '../validators/validate.js';
import {
  bulkConsumptionBodySchema,
  consumptionBodySchema,
  consumptionParamsSchema,
  consumptionQuerySchema,
  consumptionUpdateBodySchema,
} from '../validators/meal.validator.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(authenticate, authorizeRoles(ROLES.VENDOR));
router.get('/', validate(consumptionQuerySchema, 'query'), list);
router.post('/bulk', validate(bulkConsumptionBodySchema), createBulk);
router.post('/', validate(consumptionBodySchema), create);
router.patch(
  '/:id',
  validate(consumptionParamsSchema, 'params'),
  validate(consumptionUpdateBodySchema),
  update,
);

export default router;
