import express from 'express';
import * as controller from '../controllers/reservaController.js';
import { authenticate } from '../lib/middlewares/auth.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Reservas
 *   description: Reserva de quadras/locais por horário (sem choque com outras reservas ou eventos)
 */

/**
 * @swagger
 * /reservas:
 *   post:
 *     summary: Reservar um local em um horário
 *     description: O valor total é calculado pelo preço/hora do local. Bloqueia horários já reservados ou ocupados por eventos, datas passadas e reservas acima de 24 h.
 *     tags: [Reservas]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [localId, dataHoraInicio, dataHoraFim]
 *             properties:
 *               localId: { type: integer, example: 1 }
 *               dataHoraInicio: { type: string, format: date-time, example: "2026-12-20T13:00:00Z" }
 *               dataHoraFim: { type: string, format: date-time, example: "2026-12-20T15:00:00Z" }
 *     responses:
 *       201: { description: Reserva criada }
 *       400: { description: Dados inválidos, data passada ou fim antes do início }
 *       401: { description: Token não fornecido ou inválido }
 *       404: { description: Local não encontrado }
 *       409: { description: Horário já reservado ou ocupado por evento }
 */
router.post('/', authenticate, controller.criar);

/**
 * @swagger
 * /reservas/minhas:
 *   get:
 *     summary: Listar as minhas reservas
 *     tags: [Reservas]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [PENDENTE, CONFIRMADA, CANCELADA] }
 *       - in: query
 *         name: periodo
 *         schema: { type: string, enum: [proximas, passadas] }
 *     responses:
 *       200: { description: Lista de reservas do usuário logado (com o local) }
 *       401: { description: Token não fornecido ou inválido }
 */
router.get('/minhas', authenticate, controller.listarMinhas);

/**
 * @swagger
 * /reservas/{id}/cancelar:
 *   patch:
 *     summary: Cancelar uma reserva própria
 *     tags: [Reservas]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Reserva cancelada }
 *       400: { description: Já cancelada ou já começou }
 *       403: { description: A reserva é de outra pessoa }
 *       404: { description: Reserva não encontrada }
 */
router.patch('/:id/cancelar', authenticate, controller.cancelar);

export default router;
