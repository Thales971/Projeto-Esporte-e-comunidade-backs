import express from 'express';
import * as controller from '../controllers/authController.js';
import { validate } from '../lib/middlewares/validate.js';
import { authenticate } from '../lib/middlewares/auth.js';
import { registerSchema, loginSchema } from '../models/UsuarioModel.js';

const router = express.Router();

router.post('/register', validate(registerSchema), controller.register);
router.post('/login', validate(loginSchema), controller.login);
router.get('/me', authenticate, controller.me);
router.put('/me', authenticate, controller.updateProfile);
router.put('/password', authenticate, controller.changePassword);

export default router;
