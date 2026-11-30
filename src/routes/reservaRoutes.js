
import express from 'express';
import * as controller from '../controllers/reservaController.js';
import { authenticate } from '../lib/middlewares/auth.js';

const router = express.Router();

router.post('/', authenticate, controller.criar);
router.get('/minhas', authenticate, controller.listarMinhas);
router.patch('/:id/cancelar', authenticate, controller.cancelar);

export default router;
