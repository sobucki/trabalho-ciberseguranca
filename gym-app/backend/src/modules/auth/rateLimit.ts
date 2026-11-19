import { createHash } from "node:crypto";
import { RequestHandler } from "express";
export function loginLimiter(now = Date.now): RequestHandler {
  // A demonstração possui uma única instância. Réplicas exigiriam um contador compartilhado.
  const buckets = new Map<string, { count: number; until: number }>();
  const windowMs = 15 * 60 * 1000;
  return (req, res, next) => {
    const time = now();
    for (const [key, bucket] of buckets)
      if (bucket.until <= time) buckets.delete(key);
    const account =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const keys: [string, number][] = [
      ["ip:" + req.ip, 15],
      ["account:" + createHash("sha256").update(account).digest("hex"), 5],
    ];
    if (
      buckets.size > 10000 ||
      keys.some(([key, max]) => (buckets.get(key)?.count || 0) >= max)
    ) {
      res.setHeader("Retry-After", String(Math.ceil(windowMs / 1000)));
      res.status(429).json({ error: "Muitas tentativas. Aguarde 15 minutos." });
      return;
    }
    for (const [key] of keys) {
      const bucket = buckets.get(key) || { count: 0, until: time + windowMs };
      bucket.count++;
      buckets.set(key, bucket);
    }
    next();
  };
}
