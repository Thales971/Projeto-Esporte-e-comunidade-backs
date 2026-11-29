import UsuarioModel, { usuarioSchema, filtrosUsuarioSchema } from '../models/UsuarioModel.js';
import { obterId, tratarErro } from '../lib/helpers/erros.js';

const mensagens = {
  naoEncontrado: 'Usuário não encontrado',
  duplicado: 'E-mail já cadastrado',
  vinculado: 'Não é possível excluir este usuário porque existem registros vinculados à conta',
};

// Listar usuários (somente organizador, definido na rota)
export const listar = async (req, res) => {
  try {
    const filtros = filtrosUsuarioSchema.parse(req.query);
    const resultado = await UsuarioModel.buscarTodos(filtros);

    return res.json(resultado);
  } catch (error) {
    return tratarErro(res, error, 'listar usuário', mensagens);
  }
};

// Buscar usuário por ID (o próprio usuário ou um organizador)
export const buscarPorId = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de usuário inválido' });
  }

  if (req.usuario.id !== id && req.usuario.papel !== 'ORGANIZADOR') {
    return res.status(403).json({ error: 'Acesso negado' });
  }

  try {
    const usuario = await UsuarioModel.buscarPorId(id);

    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    return res.json({ data: usuario });
  } catch (error) {
    return tratarErro(res, error, 'buscar usuário', mensagens);
  }
};

// Perfil público de atleta ou organizador (sem e-mail e telefone)
export const perfil = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de usuário inválido' });
  }

  try {
    const usuario = await UsuarioModel.buscarPerfil(id);

    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    return res.json({ data: usuario });
  } catch (error) {
    return tratarErro(res, error, 'buscar perfil', mensagens);
  }
};

// Atualizar usuário (somente a própria conta)
export const atualizar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de usuário inválido' });
  }

  try {
    const dados = usuarioSchema.parse(req.body);

    if (req.usuario.id !== id) {
      return res.status(403).json({ error: 'Você só pode alterar a sua própria conta' });
    }

    const usuario = await new UsuarioModel({ ...dados, id }).atualizar();

    return res.json({
      message: 'Usuário atualizado com sucesso',
      data: usuario,
    });
  } catch (error) {
    return tratarErro(res, error, 'atualizar usuário', mensagens);
  }
};

// Excluir usuário (somente a própria conta)
export const deletar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de usuário inválido' });
  }

  if (req.usuario.id !== id) {
    return res.status(403).json({ error: 'Você só pode excluir a sua própria conta' });
  }

  try {
    await new UsuarioModel({ id }).deletar();

    return res.json({ message: 'Usuário excluído com sucesso' });
  } catch (error) {
    return tratarErro(res, error, 'excluir usuário', mensagens);
  }
};
