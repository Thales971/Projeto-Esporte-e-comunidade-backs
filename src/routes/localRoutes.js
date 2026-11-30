import express from 'express';
import * as controller from '../controllers/localController.js';
import { authenticate } from '../lib/middlewares/auth.js';
import { authorize } from '../lib/middlewares/role.js';

const router = express.Router();

/**
 * @swagger
 * /locais:
 *   get:
 *     summary: Listar locais
 *     tags: [Locais]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de locais
 */

/**
 * @swagger
 * /locais/{id}/agenda:
 *   get:
 *     summary: Horários ocupados do local em um dia
 *     tags: [Locais]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: data
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *           example: 2026-12-01
 *     responses:
 *       200:
 *         description: Agenda do local
 *       400:
 *         description: ID inválido ou data inválida
 *       404:
 *         description: Local não encontrado
 */

/**
 * @swagger
 * /locais/{id}:
 *   get:
 *     summary: Buscar local por ID
 *     tags: [Locais]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Local encontrado
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Local não encontrado
 */

/**
 * @swagger
 * /locais:
 *   post:
 *     summary: Criar local
 *     tags: [Locais]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - endereco
 *               - cidade
 *               - cep
 *             properties:
 *               nome:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 120
 *                 example: Ginásio Municipal
 *               endereco:
 *                 type: string
 *                 example: Rua das Flores, 100
 *               bairro:
 *                 type: string
 *                 example: Centro
 *               cidade:
 *                 type: string
 *                 example: Valinhos
 *               cep:
 *                 type: string
 *                 example: 13270000
 *               capacidade:
 *                 type: integer
 *                 example: 100
 *               tipo:
 *                 type: string
 *                 example: Quadra
 *               comodidades:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Vestiário", "Estacionamento"]
 *               precoHora:
 *                 type: number
 *                 example: 50.00
 *               ativo:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Local criado com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas organizador)
 */

/**
 * @swagger
 * /locais/{id}:
 *   put:
 *     summary: Atualizar local
 *     tags: [Locais]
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
 *               nome:
 *                 type: string
 *               endereco:
 *                 type: string
 *               bairro:
 *                 type: string
 *               cidade:
 *                 type: string
 *               cep:
 *                 type: string
 *               capacidade:
 *                 type: integer
 *               tipo:
 *                 type: string
 *               comodidades:
 *                 type: array
 *                 items:
 *                   type: string
 *               precoHora:
 *                 type: number
 *               ativo:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Local atualizado
 *       400:
 *         description: Dados inválidos ou ID inválido
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas organizador)
 *       404:
 *         description: Local não encontrado
 */

/**
 * @swagger
 * /locais/{id}:
 *   delete:
 *     summary: Excluir local
 *     tags: [Locais]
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
 *         description: Local excluído
 *       400:
 *         description: ID inválido
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas organizador)
 *       404:
 *         description: Local não encontrado
 *       409:
 *         description: Local possui eventos vinculados
 */

router.get('/', controller.listar);
router.get('/:id/agenda', controller.agenda);
router.get('/:id', controller.buscarPorId);
router.post('/', authenticate, authorize('ORGANIZADOR'), controller.criar);
router.put('/:id', authenticate, authorize('ORGANIZADOR'), controller.atualizar);
router.delete('/:id', authenticate, authorize('ORGANIZADOR'), controller.deletar);

export default router;
