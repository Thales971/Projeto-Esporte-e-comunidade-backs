import express from 'express';
import * as controller from '../controllers/inscricaoController.js';
import { authenticate } from '../lib/middlewares/auth.js';
import { authorize } from '../lib/middlewares/role.js';

const router = express.Router();

router.post('/', authenticate, authorize('PARTICIPANTE'), controller.criar);

router.get('/minhas', authenticate, controller.listarMinhas);
router.get('/minhas/espera', authenticate, controller.listarMinhasFilas);
router.delete('/espera/:eventoId', authenticate, controller.sairDaFila);

router.get('/evento/:id', authenticate, authorize('ORGANIZADOR'), controller.listarPorEvento);
router.get('/evento/:id/espera', authenticate, authorize('ORGANIZADOR'), controller.listarEsperaDoEvento);

router.patch('/:id/cancelar', authenticate, controller.cancelar);
router.patch('/:id/checkin', authenticate, authorize('ORGANIZADOR'), controller.checkin);

export default router;
