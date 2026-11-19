import "reflect-metadata";
import express from "express";
import helmet from "helmet";
import "./shared/container";
import userRoutes from "./routes/userRoutes";
import professorRoutes from "./routes/professorRoutes";
import studentRoutes from "./routes/studentRoutes";
import eventRoutes from "./routes/eventRoutes";
import eventParticipantRoutes from "./routes/eventParticipantRoutes";
import physicalAssessmentRoutes from "./routes/physicalAssessmentRoutes";
import trainingRoutes from "./routes/trainingRoutes";
import { authRoutes } from "./modules/auth/auth.routes";
import { authenticate, jwtSecret } from "./modules/auth/session";
import { accessPolicy } from "./shared/http/accessPolicy";
import { errorHandler, protectResponses } from "./shared/http/security";
export function createApp() {
  jwtSecret();
  const app = express();
  app.disable("x-powered-by");
  // Há um único proxy confiável (nginx); a API não publica porta no host.
  app.set("trust proxy", 1);
  app.use(helmet({ strictTransportSecurity: false }));
  app.use(protectResponses);
  app.use(express.json({ limit: "32kb" }));
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/api/auth", authRoutes());
  app.use("/api", authenticate);
  app.use("/api/users", accessPolicy("users"), userRoutes);
  app.use("/api/professors", accessPolicy("professors"), professorRoutes);
  app.use("/api/students", accessPolicy("students"), studentRoutes);
  app.use("/api/events", accessPolicy("events"), eventRoutes);
  app.use(
    "/api/event-participants",
    accessPolicy("event_participants"),
    eventParticipantRoutes,
  );
  app.use(
    "/api/physical-assessments",
    accessPolicy("physical_assessments"),
    physicalAssessmentRoutes,
  );
  app.use("/api/trainings", accessPolicy("trainings"), trainingRoutes);
  app.use((_req, res) => {
    res.status(404).json({ error: "Rota não encontrada." });
  });
  app.use(errorHandler);
  return app;
}
