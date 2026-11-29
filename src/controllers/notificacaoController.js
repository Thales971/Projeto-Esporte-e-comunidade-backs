import NotificacaoModel, { filtrosNotificacaoSchema } from '../models/NotificacaoModel.js';
import { obterId, tratarErro } from '../lib/helpers/erros.js';

const mensagens = { naoEncontrado: 'Notificação não encontrada' };

// Notificações do usuário logado (?naoLidas=true para só as novas)
export const listar = async (req, res) => {
  try {
    const filtros = filtrosNotificacaoSchema.parse(req.query);
    const resultado = await NotificacaoModel.buscarPorUsuario(req.usuario.id, filtros);

    return res.json(resultado);
  } catch (error) {
    return tratarErro(res, error, 'listar notificações', mensagens);
  }
};

export const marcarComoLida = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de notificação inválido' });
  }

  try {
    const notificacao = await NotificacaoModel.marcarComoLida(id, req.usuario.id);

    return res.json({ message: 'Notificação marcada como lida', data: notificacao });
  } catch (error) {
    return tratarErro(res, error, 'atualizar notificação', mensagens);
  }
};

export const marcarTodasComoLidas = async (req, res) => {
  try {
    const { count } = await NotificacaoModel.marcarTodasComoLidas(req.usuario.id);

    return res.json({ message: 'Notificações marcadas como lidas', data: { atualizadas: count } });
  } catch (error) {
    return tratarErro(res, error, 'atualizar notificações', mensagens);
  }
};
