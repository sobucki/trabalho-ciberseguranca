import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { chmodSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { User } from "../models/User";
import { Student } from "../models/Student";
import { Professor } from "../models/Professor";
import { Event } from "../models/Event";
import { EventParticipant } from "../models/EventParticipant";
import { PhysicalAssessment } from "../models/PhysicalAssessment";
import { Training } from "../models/Training";

interface Tables {
  sessions: { id: string; user_id: string; expires_at: number };
  users: User;
  students: Student;
  professors: Professor;
  events: Event;
  event_participants: EventParticipant;
  physical_assessments: PhysicalAssessment;
  trainings: Training;
}
export type Table = keyof Tables;
const tables: Table[] = [
  "sessions",
  "users",
  "students",
  "professors",
  "events",
  "event_participants",
  "physical_assessments",
  "trainings",
];

export function createStore(path: string) {
  if (path !== ":memory:")
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path);
  if (path !== ":memory:") chmodSync(path, 0o600);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;");
  for (const table of tables)
    db.exec(
      `CREATE TABLE IF NOT EXISTS ${table} (id TEXT PRIMARY KEY, doc TEXT NOT NULL)`,
    );
  class Query<T extends { id: string }> implements PromiseLike<{
    data: T[];
    error: null;
  }> {
    private action = "select";
    private values: object = {};
    private filter?: [string, unknown];
    constructor(private table: Table) {}
    insert(values: object) {
      this.action = "insert";
      this.values = values;
      return this;
    }
    update(values: object) {
      this.action = "update";
      this.values = values;
      return this;
    }
    delete() {
      this.action = "delete";
      return this;
    }
    select(_columns?: string) {
      return this;
    }
    eq(column: string, value: unknown) {
      this.filter = [column, value];
      return this;
    }
    private execute(): T[] {
      const rows = (
        db.prepare(`SELECT doc FROM ${this.table}`).all() as { doc: string }[]
      )
        .map((row) => JSON.parse(row.doc) as T)
        .filter(
          (row) =>
            !this.filter ||
            (row as Record<string, unknown>)[this.filter[0]] === this.filter[1],
        );
      if (this.action === "insert") {
        const row = {
          ...this.values,
          id: randomUUID(),
          created_at: new Date().toISOString(),
        } as unknown as T;
        db.prepare(`INSERT INTO ${this.table} (id, doc) VALUES (?, ?)`).run(
          row.id,
          JSON.stringify(row),
        );
        return [row];
      }
      if (this.action === "update")
        return rows.map((row) => {
          const updated = { ...row, ...this.values, id: row.id };
          db.prepare(`UPDATE ${this.table} SET doc = ? WHERE id = ?`).run(
            JSON.stringify(updated),
            row.id,
          );
          return updated;
        });
      if (this.action === "delete") {
        // A cascata pertence à exclusão efetiva, nunca ao middleware: um caminho inexistente não pode apagar dependências.
        db.exec("SAVEPOINT excluir_registros");
        try {
          for (const row of rows) {
            if (this.table === "students") {
              for (const dependent of [
                "physical_assessments",
                "trainings",
                "event_participants",
              ]) {
                db.prepare(
                  `DELETE FROM ${dependent} WHERE json_extract(doc, '$.student_id') = ?`,
                ).run(row.id);
              }
            }
            db.prepare(`DELETE FROM ${this.table} WHERE id = ?`).run(row.id);
          }
          db.exec("RELEASE excluir_registros");
        } catch (error) {
          db.exec("ROLLBACK TO excluir_registros; RELEASE excluir_registros");
          throw error;
        }
        return [];
      }
      return rows;
    }
    single(): { data: T; error: null } {
      // Diferente do PostgREST (PGRST116), ausência é null sem erro: os DAOs existentes permitem o 404 das rotas.
      return { data: (this.execute()[0] ?? null) as T, error: null };
    }
    then<TResult1 = { data: T[]; error: null }, TResult2 = never>(
      resolve?:
        | ((value: {
            data: T[];
            error: null;
          }) => TResult1 | PromiseLike<TResult1>)
        | null,
      reject?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): PromiseLike<TResult1 | TResult2> {
      return Promise.resolve()
        .then(() => ({ data: this.execute(), error: null }))
        .then(resolve, reject);
    }
  }
  return {
    from<K extends Table>(table: K) {
      if (!tables.includes(table)) throw new Error("Tabela desconhecida");
      return new Query<Tables[K]>(table);
    },
    transaction<T>(work: () => T): T {
      db.exec("BEGIN IMMEDIATE");
      try {
        const result = work();
        db.exec("COMMIT");
        return result;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    close: () => db.close(),
  };
}
// Inicialização preguiçosa evita abrir arquivos só por importar DAOs em testes.
let store: ReturnType<typeof createStore> | undefined;
export const localStore = {
  transaction<T>(work: () => T): T {
    store ??= createStore(process.env.DATABASE_PATH || "./data/gym.sqlite");
    return store.transaction(work);
  },
  from<K extends Table>(table: K) {
    store ??= createStore(process.env.DATABASE_PATH || "./data/gym.sqlite");
    return store.from(table);
  },
};
