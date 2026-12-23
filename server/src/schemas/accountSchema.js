import { z } from 'zod';

export const accountSchema = z.object({
  name: z
    .string({ error: 'Enter your name' })
    .trim()
    .min(1, 'Enter your name')
    .max(80, 'Name must be 80 characters or fewer'),
});
