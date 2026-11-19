import { ErrorRequestHandler, RequestHandler, Response } from "express";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const secrets = /password|senha|token|cookie|authorization|secret/i;
export function sanitize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitize);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !secrets.test(key))
        .map(([key, item]) => [key, sanitize(item)]),
    );
  return value;
}
export const protectResponses: RequestHandler = (_req, res, next) => {
  const json = res.json.bind(res);
  res.json = ((body: unknown) => json(sanitize(body))) as Response["json"];
  res.setHeader("Cache-Control", "no-store");
  next();
};
export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  _next,
) => {
  if (error instanceof ZodError) {
    res
      .status(400)
      .json({
        error: "Dados inválidos.",
        fields: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: "Valor inválido.",
        })),
      });
    return;
  }
  if (error instanceof AppError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({ error: "JSON inválido." });
    return;
  }
  // Mensagens arbitrárias de bibliotecas podem conter credenciais ou dados clínicos. O log guarda tipo e pilha, sem a mensagem/corpo.
  const frames =
    error instanceof Error
      ? error.stack?.split("\n").filter((line) => /^\s+at /.test(line))
      : [];
  console.error("Falha interna da API", {
    type: error instanceof Error ? error.name : typeof error,
    frames,
  });
  res.status(500).json({ error: "Erro interno. Tente novamente." });
};
export function visible<T extends { id: string }>(
  res: Response,
  rows: T[],
): T[] {
  const ids = res.locals.visibleIds as Set<string> | undefined;
  return ids ? rows.filter((row) => ids.has(row.id)) : rows;
}
