import { z } from 'zod';
import { APP_TIMEZONE } from '../utils/constants.js';

export const createMessSchema = z.object({
  name: z.string().trim().min(1).max(100),
}).strict();

export const updateMessSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  timezone: z.literal(APP_TIMEZONE).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: 'Provide at least one mess setting to update',
});

export const subscriptionIdSchema = z.object({
  subscriptionId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid subscription id'),
}).strict();
