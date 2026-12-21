import { z } from 'zod';

export const joinMessSchema = z.object({
  inviteCode: z.string().trim().min(1).max(32),
}).strict();
