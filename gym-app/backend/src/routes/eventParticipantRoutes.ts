
import { Router } from 'express';
import * as eventParticipantService from '../services/eventParticipantService';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const eventParticipant = await eventParticipantService.createEventParticipant(req.body);
    res.status(201).json(eventParticipant);
  } catch (error: unknown) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.get('/', async (req, res) => {
  try {
    const eventParticipants = await eventParticipantService.getAllEventParticipants();
    res.json(eventParticipants);
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const eventParticipant = await eventParticipantService.getEventParticipantById(req.params.id);
    if (eventParticipant) {
      res.json(eventParticipant);
    } else {
      res.status(404).send('EventParticipant not found');
    }
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const eventParticipant = await eventParticipantService.updateEventParticipant(req.params.id, req.body);
    res.json(eventParticipant);
  } catch (error: unknown) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await eventParticipantService.deleteEventParticipant(req.params.id);
    res.status(204).send();
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
