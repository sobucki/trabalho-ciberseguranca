import "dotenv/config";
import { randomBytes } from "node:crypto";
import { supabase } from "./services/supabase";
import { hashPassword } from "./modules/auth/password";
export async function seed(output: (message: string) => void = console.log) {
  const providedPassword = process.env.SEED_PASSWORD;
  if (providedPassword && providedPassword.length < 12)
    throw new Error("SEED_PASSWORD deve ter pelo menos 12 caracteres.");
  async function account(
    email: string,
    name: string,
    role: "professor" | "student",
  ) {
    const { data: existing } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .single();
    if (existing) return existing;
    const password = providedPassword || randomBytes(18).toString("base64url");
    const { data: user } = await supabase
      .from("users")
      .insert({
        email,
        name,
        role,
        password_hash: await hashPassword(password),
      })
      .select()
      .single();
    // Exceção deliberada somente na carga inicial: a senha gerada deve ser entregue uma vez, nunca nos logs HTTP.
    output(
      providedPassword
        ? `Conta criada: ${email}. Senha recebida de SEED_PASSWORD.`
        : `Conta criada: ${email}. Senha inicial (exibida uma única vez): ${password}`,
    );
    return user;
  }
  const user = await account(
    "professor@example.test",
    "Professor Demonstração (fictício)",
    "professor",
  );
  let { data: professor } = await supabase
    .from("professors")
    .select("*")
    .eq("user_id", user.id)
    .single();
  if (!professor)
    ({ data: professor } = await supabase
      .from("professors")
      .insert({
        user_id: user.id,
        cref_number: "DEMO-000",
        phone: "00000000000",
      })
      .select()
      .single());
  for (const [index, name] of [
    "Ana Exemplo",
    "Bruno Exemplo",
    "Clara Exemplo",
  ].entries()) {
    const studentUser = await account(
      `aluno${index + 1}@example.test`,
      `${name} (fictício)`,
      "student",
    );
    let { data: student } = await supabase
      .from("students")
      .select("*")
      .eq("user_id", studentUser.id)
      .single();
    if (!student)
      ({ data: student } = await supabase
        .from("students")
        .insert({
          user_id: studentUser.id,
          professor_id: professor.id,
          name: studentUser.name,
          height: 168 + index * 4,
          weight: 62 + index * 5,
          goal: "Concluir uma corrida fictícia de 5 km",
          preferred_days: ["segunda", "quarta"],
          medical_history: "Exemplo didático: sem informação clínica real.",
          emergency_contact_name: "Contato fictício",
          emergency_contact_phone: "00000000000",
        })
        .select()
        .single());
    const date = "2026-11-19";
    const { data: trainings } = await supabase
      .from("trainings")
      .select("*")
      .eq("student_id", student.id);
    if (!trainings.length)
      await supabase
        .from("trainings")
        .insert({
          student_id: student.id,
          professor_id: professor.id,
          date,
          type: ["Corrida leve", "Treino intervalado", "Caminhada e corrida"][
            index
          ],
          details: "Sessão fictícia de 30 minutos.",
          shift: "morning",
        })
        .select()
        .single();
    const { data: assessments } = await supabase
      .from("physical_assessments")
      .select("*")
      .eq("student_id", student.id);
    if (!assessments.length)
      await supabase
        .from("physical_assessments")
        .insert({
          student_id: student.id,
          date,
          vo2max: 38 + index,
          fat_percentage: 20 + index,
          notes: "Valores inteiramente fictícios para demonstração.",
        })
        .select()
        .single();
  }
  output("Carga inicial concluída. Registros existentes foram preservados.");
}
if (require.main === module)
  seed().catch(() => {
    console.error(
      "Falha na carga inicial. Verifique a configuração e as permissões do banco.",
    );
    process.exitCode = 1;
  });
