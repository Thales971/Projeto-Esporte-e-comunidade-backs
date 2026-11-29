import express from 'express';
import * as controller from '../controllers/notificacaoController.js';
import { authenticate } from '../lib/middlewares/auth.js';

const router = express.Router();

router.get('/', authenticate, controller.listar);
router.patch('/lidas', authenticate, controller.marcarTodasComoLidas);
router.patch('/:id/lida', authenticate, controller.marcarComoLida);

export default router;
