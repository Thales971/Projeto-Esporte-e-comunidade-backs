import express from 'express';
import * as controller from '../controllers/uploadController.js';
import { authenticate } from '../lib/middlewares/auth.js';
import { authorize } from '../lib/middlewares/role.js';
import { receberImagem } from '../lib/middlewares/fileGate.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Uploads
 *   description: Envio de imagens para o Supabase Storage (bucket público). Formato multipart/form-data, campo "imagem", JPG/PNG/WEBP/GIF até 5 MB. A imagem é redimensionada (máx. 1200 px) e convertida para WebP.
 */

/**
 * @swagger
 * /uploads/eventos/{id}:
 *   post:
 *     summary: Enviar imagem de capa do evento (organizador dono)
 *     tags: [Uploads]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               imagem: { type: string, format: binary }
 *     responses:
 *       200: { description: Imagem salva; retorna a URL pública e atualiza imagemUrl do evento }
 *       400: { description: Sem arquivo, tipo não permitido ou imagem inválida }
 *       401: { description: Token não fornecido ou inválido }
 *       403: { description: Não é o organizador do evento }
 *       404: { description: Evento não encontrado }
 *       413: { description: Imagem maior que 5 MB }
 */
router.post('/eventos/:id', authenticate, authorize('ORGANIZADOR'), receberImagem, controller.imagemEvento);

/**
 * @swagger
 * /uploads/locais/{id}:
 *   post:
 *     summary: Enviar foto do local/quadra (organizador)
 *     tags: [Uploads]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               imagem: { type: string, format: binary }
 *     responses:
 *       200: { description: Foto salva; atualiza fotoUrl do local }
 *       400: { description: Arquivo ausente ou inválido }
 *       403: { description: Apenas organizadores }
 *       404: { description: Local não encontrado }
 */
router.post('/locais/:id', authenticate, authorize('ORGANIZADOR'), receberImagem, controller.fotoLocal);

/**
 * @swagger
 * /uploads/categorias/{id}:
 *   post:
 *     summary: Envia a imagem de capa de uma categoria/modalidade
 *     tags: [Uploads]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [imagem]
 *             properties:
 *               imagem: { type: string, format: binary }
 *     responses:
 *       200: { description: Imagem salva; devolve a URL pública e a categoria atualizada }
 *       400: { description: Arquivo ausente, inválido ou de tipo não permitido }
 *       401: { description: Sem token }
 *       403: { description: Apenas organizadores }
 *       404: { description: Categoria não encontrada }
 *       413: { description: Arquivo maior que 5 MB }
 */
router.post('/categorias/:id', authenticate, authorize('ORGANIZADOR'), receberImagem, controller.imagemCategoria);

/**
 * @swagger
 * /uploads/perfil:
 *   post:
 *     summary: Enviar foto de perfil do usuário logado
 *     tags: [Uploads]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               imagem: { type: string, format: binary }
 *     responses:
 *       200: { description: Foto salva; atualiza fotoUrl do usuário }
 *       400: { description: Arquivo ausente ou inválido }
 *       401: { description: Token não fornecido ou inválido }
 */

router.post('/perfil', authenticate, receberImagem, controller.fotoPerfil);

export default router;
