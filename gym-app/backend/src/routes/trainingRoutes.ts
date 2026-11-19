
import { Router } from 'express';
import * as trainingService from '../services/trainingService';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const training = await trainingService.createTraining(req.body);
    res.status(201).json(training);
  } catch (error: unknown) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.get('/', async (req, res) => {
  try {
    const trainings = await trainingService.getAllTrainings();
    res.json(trainings);
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const training = await trainingService.getTrainingById(req.params.id);
    if (training) {
      res.json(training);
    } else {
      res.status(404).send('Training not found');
    }
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const training = await trainingService.updateTraining(req.params.id, req.body);
    res.json(training);
  } catch (error: unknown) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await trainingService.deleteTraining(req.params.id);
    res.status(204).send();
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
