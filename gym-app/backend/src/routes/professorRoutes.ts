import { visible } from "../shared/http/security";

import { Router } from "express";
import * as professorService from "../services/professorService";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const professor = await professorService.createProfessor(req.body);
    res.status(201).json(professor);
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const professors = await professorService.getAllProfessors();
    res.json(visible(res, professors));
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const professor = await professorService.getProfessorById(req.params.id);
    if (professor) {
      res.json(professor);
    } else {
      res.status(404).send("Professor not found");
    }
  } catch (error: unknown) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const professor = await professorService.updateProfessor(
      req.params.id,
      req.body,
    );
    res.json(professor);
  } catch (error: unknown) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await professorService.deleteProfessor(req.params.id);
    res.status(204).send();
  } catch (error: unknown) {
    next(error);
  }
});

export default router;
