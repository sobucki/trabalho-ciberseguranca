import { visible } from "../shared/http/security";

import { Router } from "express";
import * as eventService from "../services/eventService";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const event = await eventService.createEvent(req.body);
    res.status(201).json(event);
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const events = await eventService.getAllEvents();
    res.json(visible(res, events));
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const event = await eventService.getEventById(req.params.id);
    if (event) {
      res.json(event);
    } else {
      res.status(404).send("Event not found");
    }
  } catch (error: unknown) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const event = await eventService.updateEvent(req.params.id, req.body);
    res.json(event);
  } catch (error: unknown) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await eventService.deleteEvent(req.params.id);
    res.status(204).send();
  } catch (error: unknown) {
    next(error);
  }
});

export default router;
