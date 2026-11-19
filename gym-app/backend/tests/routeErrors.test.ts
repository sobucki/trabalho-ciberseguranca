import "reflect-metadata";
import express from "express";
import request from "supertest";
import studentRoutes from "../src/routes/studentRoutes";
import professorRoutes from "../src/routes/professorRoutes";
import eventRoutes from "../src/routes/eventRoutes";
import eventParticipantRoutes from "../src/routes/eventParticipantRoutes";
import physicalAssessmentRoutes from "../src/routes/physicalAssessmentRoutes";
import trainingRoutes from "../src/routes/trainingRoutes";
import * as students from "../src/services/studentService";
import * as professors from "../src/services/professorService";
import * as events from "../src/services/eventService";
import * as participants from "../src/services/eventParticipantService";
import * as assessments from "../src/services/physicalAssessmentService";
import * as trainings from "../src/services/trainingService";
import { errorHandler, protectResponses } from "../src/shared/http/security";
jest.mock("../src/services/studentService");
jest.mock("../src/services/professorService");
jest.mock("../src/services/eventService");
jest.mock("../src/services/eventParticipantService");
jest.mock("../src/services/physicalAssessmentService");
jest.mock("../src/services/trainingService");
const resources = [
  ["alunos", studentRoutes, students],
  ["professores", professorRoutes, professors],
  ["eventos", eventRoutes, events],
  ["participantes", eventParticipantRoutes, participants],
  ["avaliações", physicalAssessmentRoutes, assessments],
  ["treinos", trainingRoutes, trainings],
] as const;
describe.each(resources)("erros de %s", (_name, router, service) => {
  const app = express();
  app.use(express.json());
  app.use(protectResponses);
  app.use("/", router);
  app.use(errorHandler);
  it.each(["post", "get", "get-id", "put", "delete"] as const)(
    "%s encaminha exceções sem vazar mensagem",
    async (operation) => {
      for (const fn of Object.values(service))
        if (jest.isMockFunction(fn))
          fn.mockRejectedValue(
            new Error("credencial=privada; TypeError: fetch failed"),
          );
      const log = jest.spyOn(console, "error").mockImplementation(() => {});
      const method = operation === "get-id" ? "get" : operation;
      const response = await request(app)
        [method](operation === "post" || operation === "get" ? "/" : "/id")
        .send({ name: "Teste fictício" });
      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        error: "Erro interno. Tente novamente.",
      });
      expect(JSON.stringify(log.mock.calls)).not.toContain(
        "credencial=privada",
      );
      log.mockRestore();
    },
  );
});
