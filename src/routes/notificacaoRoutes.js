import express from 'express';
import * as controller from '../controllers/notificacaoController.js';
import { authenticate } from '../lib/middlewares/auth.js';

const router = express.Router();

/**
 * @swagger
 * /notificacoes:
 *   get:
 *     summary: Listar notificações do usuário
 *     tags: [Notificações]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: naoLidas
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Lista de notificações
 *       401:
 *         description: Token não fornecido ou inválido
 */

/**
 * @swagger
 * /notificacoes/lidas:
 *   patch:
 *     summary: Marcar todas as notificações como lidas
 *     tags: [Notificações]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notificações marcadas como lidas
 *       401:
 *         description: Token não fornecido ou inválido
 */

/**
 * @swagger
 * /notificacoes/{id}/lida:
 *   patch:
 *     summary: Marcar notificação como lida
 *     tags: [Notificações]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Notificação marcada como lida
 *       400:
 *         description: ID inválido
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (notificação de outro usuário)
 *       404:
 *         description: Notificação não encontrada
 */

router.get('/', authenticate, controller.listar);
router.patch('/lidas', authenticate, controller.marcarTodasComoLidas);
router.patch('/:id/lida', authenticate, controller.marcarComoLida);

export default router;
