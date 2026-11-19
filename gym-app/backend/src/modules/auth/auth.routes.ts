import { Router } from "express";
import { container } from "tsyringe";
import { z } from "zod";
import { LoginUseCase } from "./useCases/LoginUseCase";
import { authenticate, endSession, startSession } from "./session";
import { loginLimiter } from "./rateLimit";
const loginSchema = z
  .object({
    email: z.email().trim().toLowerCase().max(254),
    password: z.string().min(1).max(256),
  })
  .strict();
export function authRoutes() {
  const router = Router();
  router.post("/login", loginLimiter(), async (req, res) => {
    const input = loginSchema.parse(req.body);
    const user = await container
      .resolve(LoginUseCase)
      .execute(input.email, input.password);
    await startSession(res, user);
    res.json(user);
  });
  router.get("/me", authenticate, (_req, res) => {
    res.json(res.locals.user);
  });
  router.post("/logout", authenticate, async (_req, res) => {
    await endSession(res);
    res.sendStatus(204);
  });
  return router;
}
