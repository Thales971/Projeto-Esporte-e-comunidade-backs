import express from 'express';
import * as controller from '../controllers/dashboardController.js';
import { authenticate } from '../lib/middlewares/auth.js';
import { authorize } from '../lib/middlewares/role.js';

const router = express.Router();

/**
 * @swagger
 * /dashboard/estatisticas:
 *   get:
 *     summary: Estatísticas dos eventos do organizador
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estatísticas do organizador
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas organizador)
 */

/**
 * @swagger
 * /dashboard/eventos-populares:
 *   get:
 *     summary: Eventos mais populares do organizador
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de eventos populares
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas organizador)
 */

router.get(
  '/estatisticas',
  authenticate,
  authorize('ORGANIZADOR'),
  controller.estatisticas
);

router.get(
  '/eventos-populares',
  authenticate,
  authorize('ORGANIZADOR'),
  controller.eventosPopulares
);

export default router;
