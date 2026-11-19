import { createStore } from "../src/services/localStore";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
it("mantém as cinco cadeias dos DAOs, arrays, defaults e ausência sem erro em todas as tabelas", async () => {
  const store = createStore(":memory:");
  for (const table of [
    "students",
    "users",
    "professors",
    "events",
    "event_participants",
    "physical_assessments",
    "trainings",
  ] as const) {
    const { data } = await store
      .from(table)
      .insert({ name: "Exemplo fictício", preferred_days: ["segunda"] })
      .select()
      .single();
    expect(data.id).toMatch(/^[a-f0-9-]{36}$/);
    expect("created_at" in data).toBe(true);
    expect((await store.from(table).select("*")).data).toHaveLength(1);
    expect(
      (await store.from(table).select("*").eq("id", data.id).single()).data,
    ).toEqual(data);
    expect(
      (
        await store
          .from(table)
          .update({ name: "Atualizado", id: "injetado" })
          .eq("id", data.id)
          .select()
          .single()
      ).data,
    ).toMatchObject({ id: data.id, name: "Atualizado" });
    expect(
      await store.from(table).select("*").eq("id", "ausente").single(),
    ).toEqual({ data: null, error: null });
    expect(
      (
        await store
          .from(table)
          .update({ name: "Nada" })
          .eq("id", "ausente")
          .select()
          .single()
      ).data,
    ).toBeNull();
    await store.from(table).delete().eq("id", data.id);
    expect((await store.from(table).select("*")).data).toHaveLength(0);
  }
  store.close();
});
it("persiste após fechar/reabrir e reverte transação com falha", async () => {
  const directory = mkdtempSync(join(tmpdir(), "gym-test-"));
  const path = join(directory, "sub", "db.sqlite");
  const store = createStore(path);
  const row = store
    .from("students")
    .insert({ name: "Persistente fictício", preferred_days: ["terça"] })
    .select()
    .single().data;
  expect(() =>
    store.transaction(() => {
      store.from("students").insert({ name: "Rollback" }).select().single();
      throw new Error("Falha");
    }),
  ).toThrow("Falha");
  store.close();
  const reopened = createStore(path);
  expect((await reopened.from("students").select("*")).data).toEqual([row]);
  reopened.close();
  rmSync(directory, { recursive: true });
});
