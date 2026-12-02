import express from 'express';
import * as controller from '../controllers/authController.js';
import { validate } from '../lib/middlewares/validate.js';
import { authenticate } from '../lib/middlewares/auth.js';
import { registerSchema, loginSchema } from '../models/UsuarioModel.js';
import { limiteLogin, limiteCadastro } from '../lib/middlewares/rateLimit.js';

const router = express.Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Cadastro de novo usuário
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - email
 *               - senha
 *             properties:
 *               nome:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 120
 *                 example: João Silva
 *               email:
 *                 type: string
 *                 format: email
 *                 example: joao@email.com
 *               senha:
 *                 type: string
 *                 minLength: 8
 *                 maxLength: 72
 *                 example: senha123
 *               telefone:
 *                 type: string
 *                 example: 11999999999
 *     responses:
 *       201:
 *         description: Usuário cadastrado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Usuário cadastrado com sucesso
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     nome:
 *                       type: string
 *                     email:
 *                       type: string
 *                     papel:
 *                       type: string
 *                     criadoEm:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Dados inválidos
 *       409:
 *         description: E-mail já cadastrado
 *       429:
 *         description: Muitos cadastros a partir desta rede
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login do usuário
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Informe o e-mail ou o telefone (só dígitos, com DDD) e a senha
 *             required:
 *               - senha
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: joao@email.com
 *               telefone:
 *                 type: string
 *                 example: 11999990001
 *               senha:
 *                 type: string
 *                 example: senha123
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Login realizado com sucesso
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 usuario:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     nome:
 *                       type: string
 *                     email:
 *                       type: string
 *                     papel:
 *                       type: string
 *       401:
 *         description: Credenciais inválidas
 *       429:
 *         description: Muitas tentativas de login
 */

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Dados do usuário autenticado
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dados do usuário
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 usuario:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     nome:
 *                       type: string
 *                     email:
 *                       type: string
 *                     papel:
 *                       type: string
 *       401:
 *         description: Token não fornecido ou inválido
 */

/**
 * @swagger
 * /auth/me:
 *   put:
 *     summary: Atualizar perfil do usuário autenticado
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 120
 *               telefone:
 *                 type: string
 *               fotoUrl:
 *                 type: string
 *                 format: uri
 *               bio:
 *                 type: string
 *                 maxLength: 500
 *               bairro:
 *                 type: string
 *                 maxLength: 80
 *               posicao:
 *                 type: string
 *                 maxLength: 40
 *               vinculo:
 *                 type: string
 *                 enum: [MENSALISTA, AVULSO]
 *     responses:
 *       200:
 *         description: Perfil atualizado com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Token não fornecido ou inválido
 */

/**
 * @swagger
 * /auth/password:
 *   put:
 *     summary: Alterar senha do usuário autenticado
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - senhaAtual
 *               - novaSenha
 *             properties:
 *               senhaAtual:
 *                 type: string
 *               novaSenha:
 *                 type: string
 *                 minLength: 8
 *                 maxLength: 72
 *     responses:
 *       200:
 *         description: Senha alterada com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Senha atual incorreta ou token inválido
 *       404:
 *         description: Usuário não encontrado
 */

router.post('/register', limiteCadastro, validate(registerSchema), controller.register);
router.post('/login', limiteLogin, validate(loginSchema), controller.login);
router.get('/me', authenticate, controller.me);
router.put('/me', authenticate, controller.updateProfile);
router.put('/password', authenticate, controller.changePassword);

export default router;
