import { visible } from "../shared/http/security";

import { Router } from "express";
import * as trainingService from "../services/trainingService";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const training = await trainingService.createTraining(req.body);
    res.status(201).json(training);
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const trainings = await trainingService.getAllTrainings();
    res.json(visible(res, trainings));
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const training = await trainingService.getTrainingById(req.params.id);
    if (training) {
      res.json(training);
    } else {
      res.status(404).send("Training not found");
    }
  } catch (error: unknown) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const training = await trainingService.updateTraining(
      req.params.id,
      req.body,
    );
    res.json(training);
  } catch (error: unknown) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await trainingService.deleteTraining(req.params.id);
    res.status(204).send();
  } catch (error: unknown) {
    next(error);
  }
});

export default router;
