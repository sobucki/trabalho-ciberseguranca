import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  role: z.enum(['professor', 'student'])
});

export type CreateUserDTO = z.infer<typeof createUserSchema>;
