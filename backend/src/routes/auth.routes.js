import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getMe, login, register } from '../controllers/auth.controller.js';
import authenticate from '../middleware/authenticate.js';
import validate from '../validators/validate.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';
import { emptyQuerySchema } from '../validators/meal.validator.js';
import config from '../config/env.js';

const router = Router();
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.NODE_ENV === 'test' ? 10000 : 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => config.NODE_ENV === 'test',
  handler: (req, res) => res.status(429).json({
    success: false,
    message: 'Too many authentication attempts. Try again later.',
  }),
});

router.post('/register', authRateLimit, validate(emptyQuerySchema, 'query'), validate(registerSchema), register);
router.post('/login', authRateLimit, validate(emptyQuerySchema, 'query'), validate(loginSchema), login);
router.get('/me', authenticate, validate(emptyQuerySchema, 'query'), getMe);

export default router;
