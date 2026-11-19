
import { Router } from 'express';
import * as professorService from '../services/professorService';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const professor = await professorService.createProfessor(req.body);
    res.status(201).json(professor);
  } catch (error: unknown) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.get('/', async (req, res) => {
  try {
    const professors = await professorService.getAllProfessors();
    res.json(professors);
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const professor = await professorService.getProfessorById(req.params.id);
    if (professor) {
      res.json(professor);
    } else {
      res.status(404).send('Professor not found');
    }
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const professor = await professorService.updateProfessor(req.params.id, req.body);
    res.json(professor);
  } catch (error: unknown) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await professorService.deleteProfessor(req.params.id);
    res.status(204).send();
  } catch (error: unknown) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
