import { visible } from "../shared/http/security";

import { Router } from "express";
import * as eventParticipantService from "../services/eventParticipantService";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const eventParticipant =
      await eventParticipantService.createEventParticipant(req.body);
    res.status(201).json(eventParticipant);
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const eventParticipants =
      await eventParticipantService.getAllEventParticipants();
    res.json(visible(res, eventParticipants));
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const eventParticipant =
      await eventParticipantService.getEventParticipantById(req.params.id);
    if (eventParticipant) {
      res.json(eventParticipant);
    } else {
      res.status(404).send("EventParticipant not found");
    }
  } catch (error: unknown) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const eventParticipant =
      await eventParticipantService.updateEventParticipant(
        req.params.id,
        req.body,
      );
    res.json(eventParticipant);
  } catch (error: unknown) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await eventParticipantService.deleteEventParticipant(req.params.id);
    res.status(204).send();
  } catch (error: unknown) {
    next(error);
  }
});

export default router;
