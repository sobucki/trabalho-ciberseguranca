import { visible } from "../shared/http/security";

import { Router } from "express";
import * as physicalAssessmentService from "../services/physicalAssessmentService";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const physicalAssessment =
      await physicalAssessmentService.createPhysicalAssessment(req.body);
    res.status(201).json(physicalAssessment);
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const physicalAssessments =
      await physicalAssessmentService.getAllPhysicalAssessments();
    res.json(visible(res, physicalAssessments));
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const physicalAssessment =
      await physicalAssessmentService.getPhysicalAssessmentById(req.params.id);
    if (physicalAssessment) {
      res.json(physicalAssessment);
    } else {
      res.status(404).send("PhysicalAssessment not found");
    }
  } catch (error: unknown) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const physicalAssessment =
      await physicalAssessmentService.updatePhysicalAssessment(
        req.params.id,
        req.body,
      );
    res.json(physicalAssessment);
  } catch (error: unknown) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await physicalAssessmentService.deletePhysicalAssessment(req.params.id);
    res.status(204).send();
  } catch (error: unknown) {
    next(error);
  }
});

export default router;
