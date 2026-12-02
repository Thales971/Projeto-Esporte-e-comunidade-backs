import jwt from 'jsonwebtoken';
import UsuarioModel, {
  registerSchema,
  loginSchema,
  perfilSchema,
  senhaSchema,
} from '../models/UsuarioModel.js';
import { tratarErro } from '../lib/helpers/erros.js';

const mensagens = {
  naoEncontrado: 'Usuário não encontrado',
  duplicado: 'E-mail ou telefone já cadastrado',
};

// Cadastro público (sempre como PARTICIPANTE)
export const register = async (req, res) => {
  try {
    const dados = registerSchema.parse(req.body);
    const existe = await UsuarioModel.buscarComSenha({ email: dados.email });

    if (existe) {
      return res.status(409).json({ error: 'E-mail já cadastrado' });
    }

    if (dados.telefone && await UsuarioModel.buscarComSenha({ telefone: dados.telefone })) {
      return res.status(409).json({ error: 'Telefone já cadastrado' });
    }

    const usuario = await new UsuarioModel(dados).criar();

    return res.status(201).json({ message: 'Usuário cadastrado com sucesso', data: usuario });
  } catch (error) {
    return tratarErro(res, error, 'cadastrar usuário', mensagens);
  }
};

export const login = async (req, res) => {
  try {
    const { email, telefone, senha } = loginSchema.parse(req.body);
    const usuario = await UsuarioModel.buscarComSenha({ email, telefone });

    // Mesma mensagem para e-mail/telefone ou senha errados (não revela qual dos dois)
    if (!usuario || !(await UsuarioModel.compararSenha(senha, usuario.senha))) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const token = jwt.sign(
      { userId: usuario.id, papel: usuario.papel },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.json({
      message: 'Login realizado com sucesso',
      token,
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, papel: usuario.papel },
    });
  } catch (error) {
    return tratarErro(res, error, 'realizar login', mensagens);
  }
};

export const me = async (req, res) => {
  return res.json({ usuario: req.usuario });
};

export const updateProfile = async (req, res) => {
  try {
    const dados = perfilSchema.parse(req.body);
    const usuario = await new UsuarioModel({ ...dados, id: req.usuario.id }).atualizar();

    return res.json({
      message: 'Perfil atualizado com sucesso',
      data: usuario,
    });
  } catch (error) {
    return tratarErro(res, error, 'atualizar perfil', mensagens);
  }
};

export const changePassword = async (req, res) => {
  try {
    const { senhaAtual, novaSenha } = senhaSchema.parse(req.body);
    const usuario = await UsuarioModel.buscarComSenha({ id: req.usuario.id });

    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    const valida = await UsuarioModel.compararSenha(senhaAtual, usuario.senha);

    if (!valida) {
      return res.status(401).json({ error: 'Senha atual incorreta' });
    }

    await new UsuarioModel({ id: usuario.id }).alterarSenha(novaSenha);

    return res.json({ message: 'Senha alterada com sucesso' });
  } catch (error) {
    return tratarErro(res, error, 'alterar senha', mensagens);
  }
};
