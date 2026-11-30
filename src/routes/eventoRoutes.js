import express from 'express';
import * as controller from '../controllers/eventoController.js';
import { authenticate } from '../lib/middlewares/auth.js';
import { authorize } from '../lib/middlewares/role.js';

const router = express.Router();

/**
 * @swagger
 * /eventos:
 *   get:
 *     summary: Listar eventos com filtros e paginação
 *     tags: [Eventos]
 *     parameters:
 *       - in: query
 *         name: categoria
 *         schema:
 *           type: integer
 *       - in: query
 *         name: local
 *         schema:
 *           type: integer
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *       - in: query
 *         name: vagas
 *         schema:
 *           type: string
 *           enum: [lotados, com_vagas]
 *       - in: query
 *         name: periodo
 *         schema:
 *           type: string
 *           enum: [futuros, passados]
 *       - in: query
 *         name: gratuito
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: precoMax
 *         schema:
 *           type: number
 *       - in: query
 *         name: dataInicio
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: dataFim
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: ordenar
 *         schema:
 *           type: string
 *           enum: [vagas, data, preco]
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
 *         description: Lista de eventos
 *       400:
 *         description: Parâmetros inválidos
 */

/**
 * @swagger
 * /eventos/resumo:
 *   get:
 *     summary: Contadores da tela Explorar
 *     tags: [Eventos]
 *     responses:
 *       200:
 *         description: Resumo de eventos
 */

/**
 * @swagger
 * /eventos/minhas:
 *   get:
 *     summary: Listar eventos do organizador autenticado
 *     tags: [Eventos]
 *     security:
 *       - bearerAuth: []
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
 *         description: Lista de eventos do organizador
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas organizador)
 */

/**
 * @swagger
 * /eventos/{id}:
 *   get:
 *     summary: Buscar evento por ID
 *     tags: [Eventos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Evento encontrado
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Evento não encontrado
 */

/**
 * @swagger
 * /eventos:
 *   post:
 *     summary: Criar evento
 *     tags: [Eventos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - titulo
 *               - descricao
 *               - dataHora
 *               - vagasTotal
 *               - categoriaId
 *               - localId
 *             properties:
 *               titulo:
 *                 type: string
 *                 example: Partida de Futebol
 *               descricao:
 *                 type: string
 *                 example: Partida amistosa
 *               regras:
 *                 type: string
 *               dataHora:
 *                 type: string
 *                 format: date-time
 *                 example: 2026-12-15T19:00:00Z
 *               duracaoMin:
 *                 type: integer
 *                 example: 60
 *               vagasTotal:
 *                 type: integer
 *                 example: 10
 *               preco:
 *                 type: number
 *                 example: 0
 *               genero:
 *                 type: string
 *                 enum: [MISTO, FEMININO, MASCULINO]
 *               nivel:
 *                 type: string
 *                 enum: [LIVRE, INICIANTE, INTERMEDIARIO, AVANCADO]
 *               categoriaId:
 *                 type: integer
 *               localId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Evento criado com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas organizador)
 *       404:
 *         description: Categoria ou local não encontrado
 *       409:
 *         description: Conflito de horário no local
 */

/**
 * @swagger
 * /eventos/{id}:
 *   put:
 *     summary: Atualizar evento
 *     tags: [Eventos]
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
 *               titulo:
 *                 type: string
 *               descricao:
 *                 type: string
 *               regras:
 *                 type: string
 *               dataHora:
 *                 type: string
 *                 format: date-time
 *               duracaoMin:
 *                 type: integer
 *               vagasTotal:
 *                 type: integer
 *               preco:
 *                 type: number
 *               genero:
 *                 type: string
 *                 enum: [MISTO, FEMININO, MASCULINO]
 *               nivel:
 *                 type: string
 *                 enum: [LIVRE, INICIANTE, INTERMEDIARIO, AVANCADO]
 *               categoriaId:
 *                 type: integer
 *               localId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Evento atualizado
 *       400:
 *         description: Dados inválidos ou ID inválido
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas o organizador dono)
 *       404:
 *         description: Evento, categoria ou local não encontrado
 *       409:
 *         description: Conflito de horário no local
 */

/**
 * @swagger
 * /eventos/{id}/cancelar:
 *   patch:
 *     summary: Cancelar evento
 *     tags: [Eventos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               motivo:
 *                 type: string
 *                 example: Chuva forte
 *     responses:
 *       200:
 *         description: Evento cancelado
 *       400:
 *         description: ID inválido
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas o organizador dono)
 *       404:
 *         description: Evento não encontrado
 */

/**
 * @swagger
 * /eventos/{id}/finalizar:
 *   patch:
 *     summary: Finalizar evento
 *     tags: [Eventos]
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
 *         description: Evento finalizado
 *       400:
 *         description: ID inválido ou evento ainda não começou
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas o organizador dono)
 *       404:
 *         description: Evento não encontrado
 */

/**
 * @swagger
 * /eventos/{id}:
 *   delete:
 *     summary: Excluir evento
 *     tags: [Eventos]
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
 *         description: Evento excluído
 *       400:
 *         description: ID inválido
 *       401:
 *         description: Token não fornecido ou inválido
 *       403:
 *         description: Acesso negado (apenas o organizador dono)
 *       404:
 *         description: Evento não encontrado
 *       409:
 *         description: Evento possui participantes presentes
 */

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
