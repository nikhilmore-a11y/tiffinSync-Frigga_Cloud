import { z } from 'zod';
import { ROLES } from '../utils/constants.js';

const email = z.string().trim().email().transform((value) => value.toLowerCase());
const password = z.string()
  .min(8)
  .max(72)
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be at most 72 UTF-8 bytes');

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email,
  password,
  role: z.enum(Object.values(ROLES)),
}).strict();

export const loginSchema = z.object({
  email,
  password: password.min(8),
}).strict();
