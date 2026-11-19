import { z } from "zod";
const text = z.string().trim().max(500);
const date = z.iso
  .date()
  .refine(
    (value) => value <= new Date().toISOString().slice(0, 10),
    "Data futura",
  );
export const studentSchema = z
  .object({
    user_id: z.uuid().optional(),
    email: z.email().toLowerCase().max(254).optional(),
    professor_id: z.uuid().optional(),
    name: text.min(2).max(120),
    birthdate: date.nullable().optional(),
    gender: text.optional(),
    height: z.number().min(40).max(250).nullable().optional(),
    weight: z.number().min(10).max(400).nullable().optional(),
    goal: text.optional(),
    blood_type: z
      .enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
      .optional(),
    shirt_size: text.optional(),
    training_frequency: text.optional(),
    preferred_days: z.array(text).max(7).optional(),
    time_slots: z.array(text).max(10).optional(),
    emergency_contact_name: text.optional(),
    emergency_contact_phone: text.max(30).optional(),
    medical_history: text.max(2000).optional(),
  })
  .strict();
export const createStudentSchema = studentSchema.refine(
  (data) => Boolean(data.user_id) !== Boolean(data.email),
  "Informe e-mail ou conta existente.",
);
export const updateStudentSchema = studentSchema
  .omit({ user_id: true, email: true, professor_id: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Informe ao menos um campo.");
