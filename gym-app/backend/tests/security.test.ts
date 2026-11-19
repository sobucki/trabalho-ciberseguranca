import "reflect-metadata";
import request from "supertest";
import { randomBytes, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import express from "express";
import { createApp } from "../src/app";
import { supabase } from "../src/services/supabase";
import { seed } from "../src/seed";
import { hashPassword, passwordProvider } from "../src/modules/auth/password";
import { loginLimiter } from "../src/modules/auth/rateLimit";
import { jwtSecret, sessionSeconds } from "../src/modules/auth/session";
import { errorHandler, sanitize } from "../src/shared/http/security";
const password = randomBytes(20).toString("hex");
const app = createApp();
let professorCookie: string, studentCookie: string, foreignCookie: string;
let ownId: string, ownUserId: string, foreignId: string;
const cookie = (res: request.Response): string =>
  res.headers["set-cookie"][0].split(";")[0];
const login = (email: string) =>
  request(app).post("/api/auth/login").send({ email, password });
beforeAll(async () => {
  process.env.SEED_PASSWORD = password;
  await seed(() => {});
  professorCookie = cookie(await login("professor@example.test"));
  studentCookie = cookie(await login("aluno1@example.test"));
  const { data: students } = await supabase.from("students").select("*");
  ownId = students[0].id;
  ownUserId = students[0].user_id;
  const { data: user } = await supabase
    .from("users")
    .insert({
      name: "Outro professor fictício",
      email: "outro@example.test",
      role: "professor",
      password_hash: await hashPassword(password),
    })
    .select()
    .single();
  const { data: professor } = await supabase
    .from("professors")
    .insert({ user_id: user.id, cref_number: "DEMO", phone: "000" })
    .select()
    .single();
  const { data: student } = await supabase
    .from("students")
    .insert({
      name: "Outro aluno fictício",
      user_id: randomUUID(),
      professor_id: professor.id,
    })
    .select()
    .single();
  foreignId = student.id;
  await supabase
    .from("physical_assessments")
    .insert({ student_id: student.id, date: "2026-11-19" })
    .select()
    .single();
  await supabase
    .from("trainings")
    .insert({
      student_id: student.id,
      professor_id: professor.id,
      date: "2026-11-19",
    })
    .select()
    .single();
  foreignCookie = cookie(await login(user.email));
});
it("exige autenticação nas sete famílias, recusa JWT inválido, adulterado e expirado", async () => {
  for (const resource of [
    "students",
    "users",
    "professors",
    "events",
    "event-participants",
    "physical-assessments",
    "trainings",
  ])
    expect((await request(app).get("/api/" + resource)).status).toBe(401);
  const tokens = [
    "inválido",
    jwt.sign({}, randomBytes(48).toString("hex")),
    jwt.sign({}, jwtSecret(), { issuer: "gym-app", audience: "gym-web" }),
    jwt.sign({}, jwtSecret(), {
      subject: ownUserId,
      jwtid: "ausente",
      issuer: "gym-app",
      audience: "gym-web",
    }),
    jwt.sign({}, jwtSecret(), {
      subject: ownUserId,
      jwtid: "x",
      expiresIn: -1,
      issuer: "gym-app",
      audience: "gym-web",
    }),
  ];
  for (const token of tokens)
    expect(
      (
        await request(app)
          .get("/api/students")
          .set("Cookie", "gym_session=" + token)
      ).status,
    ).toBe(401);
});
it("usa cookie HttpOnly/Strict de 15 minutos, suporta Secure e remove hashes de todas as respostas", async () => {
  const res = await login("aluno2@example.test");
  expect(res.status).toBe(200);
  const header = res.headers["set-cookie"][0];
  expect(header).toContain("HttpOnly");
  expect(header).toContain("SameSite=Strict");
  expect(header).toContain("Max-Age=" + sessionSeconds);
  expect(JSON.stringify(res.body)).not.toContain("password_hash");
  process.env.COOKIE_SECURE = "true";
  expect(
    (await login("aluno3@example.test")).headers["set-cookie"][0],
  ).toContain("Secure");
  delete process.env.COOKIE_SECURE;
  for (const path of ["auth/me", "users", "users/" + ownUserId]) {
    const response = await request(app)
      .get("/api/" + path)
      .set("Cookie", professorCookie);
    expect(response.status).toBe(200);
    expect(JSON.stringify(response.body)).not.toContain("password_hash");
  }
});
it("aluno só vê seu registro e recebe 403 em todas as escritas", async () => {
  const res = await request(app)
    .get("/api/students")
    .set("Cookie", studentCookie);
  expect(res.body).toHaveLength(1);
  expect(res.body[0].id).toBe(ownId);
  for (const resource of [
    "students",
    "physical-assessments",
    "trainings",
    "events",
    "event-participants",
    "users",
    "professors",
  ])
    for (const method of ["post", "put", "delete"] as const) {
      expect(
        (
          await request(app)
            [method](
              "/api/" + resource + (method === "post" ? "" : "/" + ownId),
            )
            .set("Cookie", studentCookie)
            .send({})
        ).status,
      ).toBe(403);
    }
  for (const resource of ["physical-assessments", "trainings"]) {
    const response = await request(app)
      .get("/api/" + resource)
      .set("Cookie", studentCookie);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].student_id).toBe(ownId);
  }
});
it("isola professores, inclusive IDs, e bloqueia transferência e referências cruzadas", async () => {
  expect(
    (await request(app).get("/api/students").set("Cookie", professorCookie))
      .body,
  ).toHaveLength(3);
  expect(
    (await request(app).get("/api/students").set("Cookie", foreignCookie)).body,
  ).toHaveLength(1);
  for (const method of ["get", "put", "delete"] as const)
    expect(
      (
        await request(app)
          [method]("/api/students/" + foreignId)
          .set("Cookie", professorCookie)
          .send({ name: "Teste" })
      ).status,
    ).toBe(404);
  expect(
    (
      await request(app)
        .put("/api/students/" + ownId)
        .set("Cookie", professorCookie)
        .send({ professor_id: foreignId })
    ).status,
  ).toBe(400);
  for (const resource of ["physical-assessments", "trainings"]) {
    expect(
      (
        await request(app)
          .post("/api/" + resource)
          .set("Cookie", professorCookie)
          .send({ student_id: foreignId, date: "2026-11-19" })
      ).status,
    ).toBe(403);
    expect(
      (
        await request(app)
          .get("/api/" + resource)
          .set("Cookie", professorCookie)
      ).body,
    ).toHaveLength(3);
  }
});
it("executa CRUD completo validado, rejeita e-mail duplicado e exclui dependências", async () => {
  const body = {
    name: "Atleta fictício",
    email: "novo@example.test",
    height: 170,
    weight: 68,
    preferred_days: ["segunda"],
  };
  const created = await request(app)
    .post("/api/students")
    .set("Cookie", professorCookie)
    .send(body);
  expect(created.status).toBe(201);
  const id = created.body.id;
  expect(
    (
      await request(app)
        .post("/api/students")
        .set("Cookie", professorCookie)
        .send(body)
    ).status,
  ).toBe(409);
  expect(
    (
      await request(app)
        .get("/api/students/" + id)
        .set("Cookie", professorCookie)
    ).body.name,
  ).toBe(body.name);
  const updated = await request(app)
    .put("/api/students/" + id)
    .set("Cookie", professorCookie)
    .send({ name: "Nome fictício atualizado", weight: 70 });
  expect(updated.status).toBe(200);
  expect(updated.body.weight).toBe(70);
  for (const invalid of [
    {},
    { name: "X", email: "inválido" },
    { ...body, password_hash: "injetado" },
    { ...body, height: -1 },
    { ...body, preferred_days: "segunda" },
  ])
    expect(
      (
        await request(app)
          .post("/api/students")
          .set("Cookie", professorCookie)
          .send(invalid)
      ).status,
    ).toBe(400);
  expect(
    (
      await request(app)
        .put("/api/students/" + id)
        .set("Cookie", professorCookie)
        .send({})
    ).status,
  ).toBe(400);
  for (const resource of ["physical-assessments", "trainings"])
    expect(
      (
        await request(app)
          .post("/api/" + resource)
          .set("Cookie", professorCookie)
          .send({ student_id: id, date: "2026-11-19" })
      ).status,
    ).toBe(201);
  expect(
    (
      await request(app)
        .delete("/api/students/" + id)
        .set("Cookie", professorCookie)
    ).status,
  ).toBe(204);
  expect(
    (
      await request(app)
        .get("/api/students/" + id)
        .set("Cookie", professorCookie)
    ).status,
  ).toBe(404);
  expect(
    (await supabase.from("trainings").select("*").eq("student_id", id)).data,
  ).toHaveLength(0);
  expect(
    (
      await supabase
        .from("physical_assessments")
        .select("*")
        .eq("student_id", id)
    ).data,
  ).toHaveLength(0);
});
it("valida conta existente e bloqueia duplicação, conta ausente e perfil inadequado", async () => {
  const { data: user } = await supabase
    .from("users")
    .insert({
      name: "Conta fictícia",
      email: "conta@example.test",
      role: "student",
    })
    .select()
    .single();
  const body = { name: user.name, user_id: user.id };
  expect(
    (
      await request(app)
        .post("/api/students")
        .set("Cookie", professorCookie)
        .send(body)
    ).status,
  ).toBe(201);
  expect(
    (
      await request(app)
        .post("/api/students")
        .set("Cookie", professorCookie)
        .send(body)
    ).status,
  ).toBe(409);
  expect(
    (
      await request(app)
        .post("/api/students")
        .set("Cookie", professorCookie)
        .send({ ...body, user_id: randomUUID() })
    ).status,
  ).toBe(400);
  const professor = (
    await supabase
      .from("users")
      .select("*")
      .eq("email", "professor@example.test")
      .single()
  ).data;
  expect(
    (
      await request(app)
        .post("/api/students")
        .set("Cookie", professorCookie)
        .send({ ...body, user_id: professor.id })
    ).status,
  ).toBe(400);
});
it("aplica escopo a eventos/participantes e valida permissões de professor", async () => {
  const event = await request(app)
    .post("/api/events")
    .set("Cookie", professorCookie)
    .send({ name: "Corrida fictícia", date: "2026-11-19" });
  expect(event.status).toBe(201);
  expect(
    (
      await request(app)
        .post("/api/event-participants")
        .set("Cookie", professorCookie)
        .send({ event_id: event.body.id, student_id: ownId })
    ).status,
  ).toBe(201);
  for (const path of ["events", "event-participants"])
    expect(
      (
        await request(app)
          .get("/api/" + path)
          .set("Cookie", studentCookie)
      ).body,
    ).toHaveLength(1);
  expect(
    (await request(app).get("/api/events").set("Cookie", foreignCookie)).body,
  ).toHaveLength(0);
  expect(
    (
      await request(app)
        .post("/api/event-participants")
        .set("Cookie", foreignCookie)
        .send({ event_id: event.body.id, student_id: foreignId })
    ).status,
  ).toBe(403);
  expect(
    (
      await request(app)
        .post("/api/events")
        .set("Cookie", professorCookie)
        .send({ professor_id: foreignId, name: "Teste", date: "2026-11-19" })
    ).status,
  ).toBe(403);
  expect(
    (
      await request(app)
        .put("/api/events/" + event.body.id)
        .set("Cookie", professorCookie)
        .send({ name: "Atualizado" })
    ).status,
  ).toBe(200);
  expect(
    (await request(app).get("/api/professors").set("Cookie", professorCookie))
      .body,
  ).toHaveLength(1);
  expect(
    (
      await request(app)
        .post("/api/users")
        .set("Cookie", professorCookie)
        .send({})
    ).status,
  ).toBe(403);
});
it("não revela se e-mail existe e limita tentativas por conta", async () => {
  const unknown = await request(app)
    .post("/api/auth/login")
    .send({ email: "ausente@example.test", password });
  const wrong = await request(app)
    .post("/api/auth/login")
    .send({ email: "aluno1@example.test", password: "errada" });
  expect(unknown.status).toBe(401);
  expect(wrong.status).toBe(401);
  expect(unknown.body).toEqual(wrong.body);
  const isolated = createApp();
  for (let i = 0; i < 5; i++)
    expect(
      (
        await request(isolated)
          .post("/api/auth/login")
          .send({ email: "ausente@example.test", password })
      ).status,
    ).toBe(401);
  const limited = await request(isolated)
    .post("/api/auth/login")
    .send({ email: "AUSENTE@example.test", password });
  expect(limited.status).toBe(429);
  expect(limited.headers["retry-after"]).toBe("900");
});
it("logout revoga sessão mesmo em outra instância da aplicação", async () => {
  const session = cookie(await login("aluno2@example.test"));
  expect(
    (await request(app).post("/api/auth/logout").set("Cookie", session)).status,
  ).toBe(204);
  expect(
    (await request(createApp()).get("/api/auth/me").set("Cookie", session))
      .status,
  ).toBe(401);
});
it("retira fingerprint/CORS, usa Helmet e responde erros sem vazar credenciais", async () => {
  const res = await request(app).get("/api/students");
  expect(res.headers["x-powered-by"]).toBeUndefined();
  expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  expect(res.headers["x-content-type-options"]).toBe("nosniff");
  expect(res.headers["cache-control"]).toBe("no-store");
  expect((await request(app).get("/api/health")).body).toEqual({
    status: "ok",
  });
  expect((await request(app).get("/inexistente")).status).toBe(404);
  const malformed = await request(app)
    .post("/api/auth/login")
    .set("Content-Type", "application/json")
    .send("{");
  expect(malformed.status).toBe(400);
  const failing = express();
  failing.get("/", () => {
    throw new Error("password=segredo medical_history=privado");
  });
  failing.use(errorHandler);
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  const failed = await request(failing).get("/");
  expect(failed.status).toBe(500);
  expect(failed.body).toEqual({ error: "Erro interno. Tente novamente." });
  expect(JSON.stringify(log.mock.calls)).not.toMatch(/segredo|medical_history/);
  log.mockRestore();
  expect(
    sanitize({ password_hash: "x", nested: [{ token: "x", name: "ok" }] }),
  ).toEqual({ nested: [{ name: "ok" }] });
});
it("seed é idempotente e usa Argon2id com 64 MiB, três passagens e uma via", async () => {
  const before = (await supabase.from("users").select("*")).data.length;
  const print = jest.fn();
  await seed(print);
  expect((await supabase.from("users").select("*")).data.length).toBe(before);
  expect(print).toHaveBeenCalledTimes(1);
  const user = (
    await supabase.from("users").select("*").eq("id", ownUserId).single()
  ).data;
  expect(user.password_hash).toContain("$argon2id$v=19$m=65536,t=3,p=1$");
  expect(await passwordProvider.verify(user.password_hash!, password)).toBe(
    true,
  );
  process.env.SEED_PASSWORD = "curta";
  await expect(seed(print)).rejects.toThrow("12");
  process.env.SEED_PASSWORD = password;
});
it("limita IP mesmo trocando contas e libera após expiração da janela", async () => {
  let now = 1000;
  const isolated = express();
  isolated.use(express.json());
  isolated.post(
    "/",
    loginLimiter(() => now),
    (_req, res) => {
      res.sendStatus(204);
    },
  );
  for (let i = 0; i < 15; i++)
    expect(
      (
        await request(isolated)
          .post("/")
          .send({ email: "x" + i })
      ).status,
    ).toBe(204);
  expect((await request(isolated).post("/").send({})).status).toBe(429);
  now += 900001;
  expect((await request(isolated).post("/").send({})).status).toBe(204);
});
it("recusa inicialização sem segredo forte", () => {
  const original = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  expect(() => jwtSecret()).toThrow("32");
  process.env.JWT_SECRET = "curto";
  expect(() => createApp()).toThrow("32");
  process.env.JWT_SECRET = original;
});

it("caminho inexistente não apaga dependências e campos opcionais podem ser limpos", async () => {
  const before = (
    await supabase.from("trainings").select("*").eq("student_id", ownId)
  ).data;
  expect(
    (
      await request(app)
        .delete("/api/students/" + ownId + "/inexistente")
        .set("Cookie", professorCookie)
    ).status,
  ).toBe(404);
  expect(
    (await supabase.from("trainings").select("*").eq("student_id", ownId)).data,
  ).toEqual(before);
  const cleared = await request(app)
    .put("/api/students/" + ownId)
    .set("Cookie", professorCookie)
    .send({ height: null, weight: null, birthdate: null });
  expect(cleared.status).toBe(200);
  expect(cleared.body.height).toBeNull();
  expect(cleared.body.weight).toBeNull();
});
