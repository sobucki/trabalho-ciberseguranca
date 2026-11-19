import { z } from "zod";

export const updateUserSchema = z.object({
  name: z.string().optional(),
  email: z.email().optional(),
  role: z.enum(["professor", "student"]).optional(),
});

export type UpdateUserDTO = z.infer<typeof updateUserSchema>;
