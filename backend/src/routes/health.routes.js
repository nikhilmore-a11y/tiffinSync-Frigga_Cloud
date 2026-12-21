import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';
import validate from '../validators/validate.js';
import { emptyQuerySchema } from '../validators/meal.validator.js';

const router = Router();
router.get('/', validate(emptyQuerySchema, 'query'), getHealth);

export default router;
