import express from 'express';
import * as controller from '../controllers/inscricaoController.js';
import { authenticate } from '../lib/middlewares/auth.js';
import { authorize } from '../lib/middlewares/role.js';

const router = express.Router();

/**
 * @swagger
 * /inscricoes:
 *   post:
 *     summary: Criar inscrição em evento
 *     tags: [Inscrições]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - eventoId
 *             properties:
 *               eventoId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Inscrição confirmada
 *       202:
 *         description: Adicionado à lista de espera
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas participante)
 *       404:
 *         description: Evento não encontrado
 *       409:
 *         description: Inscrição duplicada ou evento lotado
 */

/**
 * @swagger
 * /inscricoes/minhas:
 *   get:
 *     summary: Listar minhas inscrições
 *     tags: [Inscrições]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [CONFIRMADO, CANCELADO, PRESENTE]
 *     responses:
 *       200:
 *         description: Lista de inscrições do usuário
 *       401:
 *         description: Token não fornecido ou inválido
 */

/**
 * @swagger
 * /inscricoes/minhas/espera:
 *   get:
 *     summary: Listar filas de espera do usuário
 *     tags: [Inscrições]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de filas de espera
 *       401:
 *         description: Token não fornecido ou inválido
 */

/**
 * @swagger
 * /inscricoes/espera/{eventoId}:
 *   delete:
 *     summary: Sair da lista de espera de um evento
 *     tags: [Inscrições]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventoId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Saiu da lista de espera
 *       400:
 *         description: ID inválido
 *       401:
 *         description: Token não fornecido ou inválido
 *       404:
 *         description: Não está na lista de espera
 */

/**
 * @swagger
 * /inscricoes/evento/{id}:
 *   get:
 *     summary: Listar inscrições de um evento
 *     tags: [Inscrições]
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
 *         description: Lista de inscrições do evento
 *       400:
 *         description: ID inválido
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas organizador dono do evento)
 *       404:
 *         description: Evento não encontrado
 */

/**
 * @swagger
 * /inscricoes/evento/{id}/espera:
 *   get:
 *     summary: Listar lista de espera de um evento
 *     tags: [Inscrições]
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
 *         description: Lista de espera do evento
 *       400:
 *         description: ID inválido
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas organizador dono do evento)
 *       404:
 *         description: Evento não encontrado
 */

/**
 * @swagger
 * /inscricoes/{id}/cancelar:
 *   patch:
 *     summary: Cancelar inscrição
 *     tags: [Inscrições]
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
 *         description: Inscrição cancelada
 *       400:
 *         description: ID inválido ou inscrição já cancelada
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado
 *       404:
 *         description: Inscrição não encontrada
 */

/**
 * @swagger
 * /inscricoes/{id}/checkin:
 *   patch:
 *     summary: Realizar check-in
 *     tags: [Inscrições]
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
 *         description: Check-in realizado
 *       400:
 *         description: ID inválido ou check-in já realizado
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas organizador dono do evento)
 *       404:
 *         description: Inscrição não encontrada
 */

router.post('/', authenticate, authorize('PARTICIPANTE'), controller.criar);

router.get('/minhas', authenticate, controller.listarMinhas);
router.get('/minhas/espera', authenticate, controller.listarMinhasFilas);
router.delete('/espera/:eventoId', authenticate, controller.sairDaFila);

router.get('/evento/:id', authenticate, authorize('ORGANIZADOR'), controller.listarPorEvento);
router.get('/evento/:id/espera', authenticate, authorize('ORGANIZADOR'), controller.listarEsperaDoEvento);

router.patch('/:id/cancelar', authenticate, controller.cancelar);
router.patch('/:id/checkin', authenticate, authorize('ORGANIZADOR'), controller.checkin);

export default router;
