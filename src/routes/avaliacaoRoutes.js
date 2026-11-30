import express from 'express';
import * as controller from '../controllers/avaliacaoController.js';
import { authenticate } from '../lib/middlewares/auth.js';
import { authorize } from '../lib/middlewares/role.js';

const router = express.Router();

/**
 * @swagger
 * /avaliacoes:
 *   post:
 *     summary: Criar avaliação de evento
 *     tags: [Avaliações]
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
 *               - nota
 *             properties:
 *               eventoId:
 *                 type: integer
 *                 example: 1
 *               nota:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comentario:
 *                 type: string
 *                 example: Ótimo evento!
 *     responses:
 *       201:
 *         description: Avaliação registrada com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas participante com check-in)
 *       404:
 *         description: Evento não encontrado
 *       409:
 *         description: Você já avaliou este evento
 */

/**
 * @swagger
 * /avaliacoes/evento/{id}:
 *   get:
 *     summary: Listar avaliações de um evento
 *     tags: [Avaliações]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de avaliações com média
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Evento não encontrado
 */

/**
 * @swagger
 * /avaliacoes/{id}:
 *   get:
 *     summary: Buscar avaliação por ID
 *     tags: [Avaliações]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Avaliação encontrada
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Avaliação não encontrada
 */

/**
 * @swagger
 * /avaliacoes/{id}:
 *   put:
 *     summary: Atualizar avaliação
 *     tags: [Avaliações]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nota:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comentario:
 *                 type: string
 *     responses:
 *       200:
 *         description: Avaliação atualizada
 *       400:
 *         description: Dados inválidos ou ID inválido
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas o autor)
 *       404:
 *         description: Avaliação não encontrada
 */

/**
 * @swagger
 * /avaliacoes/{id}:
 *   delete:
 *     summary: Excluir avaliação
 *     tags: [Avaliações]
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
 *         description: Avaliação excluída
 *       400:
 *         description: ID inválido
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas o autor ou organizador do evento)
 *       404:
 *         description: Avaliação não encontrada
 */

router.post(
  '/',
  authenticate,
  authorize('PARTICIPANTE'),
  controller.criar
);
router.get('/evento/:id', controller.listarPorEvento);
router.get('/:id', controller.buscarPorId);
router.put('/:id', authenticate, controller.atualizar);
router.delete('/:id', authenticate, controller.deletar);

export default router;
