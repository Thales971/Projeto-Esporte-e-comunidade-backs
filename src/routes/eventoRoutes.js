import express from 'express';
import * as controller from '../controllers/eventoController.js';
import { authenticate } from '../lib/middlewares/auth.js';
import { authorize } from '../lib/middlewares/role.js';

const router = express.Router();

router.get('/', controller.listar);
router.get('/resumo', controller.resumo);
router.get('/minhas', authenticate, authorize('ORGANIZADOR'), controller.meusEventos);
router.get('/:id', controller.buscarPorId);

router.post('/', authenticate, authorize('ORGANIZADOR'), controller.criar);
router.put('/:id', authenticate, authorize('ORGANIZADOR'), controller.atualizar);
router.patch('/:id/cancelar', authenticate, authorize('ORGANIZADOR'), controller.cancelar);
router.patch('/:id/finalizar', authenticate, authorize('ORGANIZADOR'), controller.finalizar);
router.delete('/:id', authenticate, authorize('ORGANIZADOR'), controller.deletar);

export default router;
