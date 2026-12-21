import { z } from 'zod';
import { getCurrentMonthString } from '../utils/time.js';
import { MEAL_TYPES } from '../utils/constants.js';

export const mealDateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD')
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, 'Date is invalid');

const mealTypeSchema = z.enum(Object.values(MEAL_TYPES));
const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid identifier');
const responseStatusSchema = z.enum(['ATTENDING', 'SKIPPED', 'attending', 'skipped'])
  .transform((value) => value.toLowerCase());
const recordStatusSchema = z.enum(['SERVED', 'NOT_SERVED', 'served', 'not_served'])
  .transform((value) => value.toLowerCase());

export const mealTypeParamsSchema = z.object({
  mealType: mealTypeSchema,
}).strict();

export const responseParamsSchema = z.object({
  date: mealDateSchema,
  mealType: mealTypeSchema,
}).strict();

export const mealDateAndTypeParamsSchema = responseParamsSchema;

export const mealScheduleSchema = z.object({
  cutoffTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'Cutoff must use HH:mm'),
  cutoffDaysBefore: z.union([z.literal(0), z.literal(1)]).default(0),
  price: z.number().finite().min(0),
  isActive: z.boolean(),
}).strict();

export const responseBodySchema = z.object({
  status: responseStatusSchema,
}).strict();

export const upcomingQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(7).default(7),
}).strict();

export const historyQuerySchema = z.object({
  from: mealDateSchema,
  to: mealDateSchema,
}).strict().refine((value) => value.from <= value.to, {
  message: '`from` must be on or before `to`',
});

export const headcountQuerySchema = z.object({
  date: mealDateSchema.optional(),
}).strict();

export const emptyQuerySchema = z.object({}).strict();

export const monthQuerySchema = z.object({
  month: z.string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must use YYYY-MM')
    .default(() => getCurrentMonthString()),
}).strict();

export const consumptionParamsSchema = z.object({
  id: objectIdSchema,
}).strict();

export const consumptionBodySchema = z.object({
  mealDate: mealDateSchema,
  mealType: mealTypeSchema,
  studentId: objectIdSchema,
  status: recordStatusSchema,
}).strict();

export const bulkConsumptionBodySchema = z.object({
  records: z.array(consumptionBodySchema).min(1).max(100),
}).strict();

export const consumptionQuerySchema = z.object({
  from: mealDateSchema,
  to: mealDateSchema,
  mealType: mealTypeSchema.optional(),
  studentId: objectIdSchema.optional(),
}).strict().refine((value) => value.from <= value.to, {
  message: '`from` must be on or before `to`',
});

export const consumptionUpdateBodySchema = z.object({
  status: recordStatusSchema,
}).strict();
