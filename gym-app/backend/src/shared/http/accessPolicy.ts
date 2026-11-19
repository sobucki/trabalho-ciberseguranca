import { RequestHandler } from "express";
import { z } from "zod";
import { supabase } from "../../services/supabase";
import { Table } from "../../services/localStore";
import { User } from "../../models/User";
import { AppError } from "./security";
import {
  createStudentSchema,
  updateStudentSchema,
} from "../../modules/students/studentDTO";
const date = z.iso.date();
const text = z.string().trim().max(2000);
const schemas = {
  physical_assessments: z
    .object({
      student_id: z.uuid(),
      date,
      cooper_distance: z.number().nonnegative().optional(),
      cooper_time: text.optional(),
      vo2max: z.number().nonnegative().optional(),
      fat_percentage: z.number().min(0).max(100).optional(),
      muscle_mass: z.number().nonnegative().optional(),
      body_fat_mass: z.number().nonnegative().optional(),
      flexibility_score: z.number().nonnegative().optional(),
      strength_score: z.number().nonnegative().optional(),
      notes: text.optional(),
    })
    .strict(),
  trainings: z
    .object({
      student_id: z.uuid(),
      professor_id: z.uuid().optional(),
      date,
      shift: z.enum(["morning", "afternoon"]).optional(),
      type: text.optional(),
      distance_km: z.number().nonnegative().optional(),
      details: text.optional(),
      intensity: text.optional(),
      feedback: text.optional(),
    })
    .strict(),
  events: z
    .object({
      professor_id: z.uuid().optional(),
      name: text.min(2),
      date,
      distance_km: z.number().nonnegative().optional(),
      location: text.optional(),
      countdown: z.number().int().nonnegative().optional(),
    })
    .strict(),
  event_participants: z
    .object({ student_id: z.uuid(), event_id: z.uuid() })
    .strict(),
};
export function accessPolicy(
  table: Exclude<Table, "sessions">,
): RequestHandler {
  return async (req, res, next) => {
    const user = res.locals.user as User;
    const write = !["GET", "HEAD"].includes(req.method);
    if (
      write &&
      (user.role !== "professor" || ["users", "professors"].includes(table))
    )
      throw new AppError(403, "Acesso não permitido.");
    const { data: professors } = await supabase.from("professors").select("*");
    const professor = professors.find((item) => item.user_id === user.id);
    const { data: allStudents } = await supabase.from("students").select("*");
    const students = allStudents.filter((item) =>
      user.role === "student"
        ? item.user_id === user.id
        : Boolean(professor && item.professor_id === professor.id),
    );
    const studentIds = new Set(students.map((item) => item.id));
    const { data: events } = await supabase.from("events").select("*");
    const { data: participants } = await supabase
      .from("event_participants")
      .select("*");
    const eventIds = new Set(
      events
        .filter((item) =>
          user.role === "professor"
            ? item.professor_id === professor?.id
            : participants.some(
                (part) =>
                  part.event_id === item.id && studentIds.has(part.student_id),
              ),
        )
        .map((item) => item.id),
    );
    const { data: rows } = await supabase.from(table).select("*");
    const allowed = rows.filter((row) => {
      if (table === "students") return studentIds.has(row.id);
      if (table === "users")
        return (
          row.id === user.id ||
          students.some((student) => student.user_id === row.id)
        );
      if (table === "professors") return row.id === professor?.id;
      if (table === "events") return eventIds.has(row.id);
      if ("student_id" in row)
        return (
          studentIds.has(row.student_id) &&
          (table !== "event_participants" ||
            ("event_id" in row && eventIds.has(row.event_id)))
        );
      return false;
    });
    res.locals.visibleIds = new Set(allowed.map((row) => row.id));
    const id = req.path.split("/").filter(Boolean)[0];
    if (id && !allowed.some((row) => row.id === id))
      throw new AppError(404, "Registro não encontrado.");
    if (write && req.method !== "DELETE") {
      if (!professor)
        throw new AppError(403, "Perfil de professor não provisionado.");
      if (table === "students") {
        req.body = (
          req.method === "POST" ? createStudentSchema : updateStudentSchema
        ).parse(req.body);
        if (req.method === "POST") {
          if (req.body.professor_id && req.body.professor_id !== professor.id)
            throw new AppError(403, "Acesso não permitido.");
          req.body.professor_id = professor.id;
          if (req.body.user_id) {
            const { data: account } = await supabase
              .from("users")
              .select("*")
              .eq("id", req.body.user_id)
              .single();
            if (!account || account.role !== "student")
              throw new AppError(400, "Conta de aluno inválida.");
            if (allStudents.some((student) => student.user_id === account.id))
              throw new AppError(409, "Conta já vinculada a uma ficha.");
          }
        }
      } else if (table in schemas) {
        const schema = schemas[table as keyof typeof schemas];
        req.body = (req.method === "POST" ? schema : schema.partial()).parse(
          req.body,
        );
        if (req.body.student_id && !studentIds.has(req.body.student_id))
          throw new AppError(403, "Acesso não permitido.");
        if (req.body.event_id && !eventIds.has(req.body.event_id))
          throw new AppError(403, "Acesso não permitido.");
        if (["events", "trainings"].includes(table)) {
          if (req.body.professor_id && req.body.professor_id !== professor.id)
            throw new AppError(403, "Acesso não permitido.");
          req.body.professor_id = professor.id;
        }
      }
    }
    next();
  };
}
