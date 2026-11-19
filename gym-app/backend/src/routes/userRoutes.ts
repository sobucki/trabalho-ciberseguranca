
import { Router } from 'express';
import { UserController } from '../modules/users/controllers/UserController';

const controller = new UserController();

const router = Router();

router.post('/', (req, res) => controller.create(req, res));

router.get('/', (req, res) => controller.list(req, res));

router.get('/:id', (req, res) => controller.show(req, res));

router.put('/:id', (req, res) => controller.update(req, res));

router.delete('/:id', (req, res) => controller.delete(req, res));

export default router;
