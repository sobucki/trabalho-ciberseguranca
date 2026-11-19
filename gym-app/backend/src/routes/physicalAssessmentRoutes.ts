
import { Router } from 'express';
import * as physicalAssessmentService from '../services/physicalAssessmentService';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const physicalAssessment = await physicalAssessmentService.createPhysicalAssessment(req.body);
    res.status(201).json(physicalAssessment);
  } catch (error: unknown) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.get('/', async (req, res) => {
  try {
    const physicalAssessments = await physicalAssessmentService.getAllPhysicalAssessments();
    res.json(physicalAssessments);
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const physicalAssessment = await physicalAssessmentService.getPhysicalAssessmentById(req.params.id);
    if (physicalAssessment) {
      res.json(physicalAssessment);
    } else {
      res.status(404).send('PhysicalAssessment not found');
    }
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const physicalAssessment = await physicalAssessmentService.updatePhysicalAssessment(req.params.id, req.body);
    res.json(physicalAssessment);
  } catch (error: unknown) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await physicalAssessmentService.deletePhysicalAssessment(req.params.id);
    res.status(204).send();
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
