
import ReservaModel, { reservaSchema, filtrosReservaSchema } from '../models/ReservaModel.js';
import { obterId, tratarErro } from '../lib/helpers/erros.js';

const mensagens = {
  naoEncontrado: 'Reserva não encontrada',
  duplicado: 'Conflito ao processar a reserva',
};

export const criar = async (req, res) => {
  try {
    const dados = reservaSchema.parse(req.body);
    const reserva = await ReservaModel.criar(dados, req.usuario.id);

    return res.status(201).json({
      message: 'Reserva criada com sucesso',
      data: reserva,
    });
  } catch (error) {
    return tratarErro(res, error, 'criar reserva', mensagens);
  }
};

export const listarMinhas = async (req, res) => {
  try {
    const filtros = filtrosReservaSchema.parse(req.query);
    const reservas = await ReservaModel.buscarPorUsuario(req.usuario.id, filtros);

    return res.json({ data: reservas });
  } catch (error) {
    return tratarErro(res, error, 'listar reservas', mensagens);
  }
};

export const cancelar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de reserva inválido' });
  }

  try {
    const reserva = await ReservaModel.cancelar(id, req.usuario.id);

    return res.json({
      message: 'Reserva cancelada com sucesso',
      data: reserva,
    });
  } catch (error) {
    return tratarErro(res, error, 'cancelar reserva', mensagens);
  }
};
