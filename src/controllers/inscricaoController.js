import InscricaoModel, { inscricaoSchema, filtrosMinhasSchema } from '../models/InscricaoModel.js';
import { obterId, tratarErro } from '../lib/helpers/erros.js';

const mensagens = {
  naoEncontrado: 'Inscrição não encontrada',
  duplicado: 'Já existe uma inscrição ou entrada na lista de espera',
  vinculado: 'Não foi possível realizar a operação devido a registros vinculados',
};

export const criar = async (req, res) => {
  try {
    const { eventoId } = inscricaoSchema.parse(req.body);
    const resultado = await InscricaoModel.inscrever(eventoId, req.usuario.id);

    if (resultado.listaEspera) {
      return res.status(202).json({
        message: 'Evento lotado. Você foi adicionado à lista de espera',
        data: { eventoId: resultado.eventoId, posicao: resultado.posicao },
      });
    }

    return res.status(201).json({
      message: 'Inscrição confirmada',
      data: resultado.inscricao,
    });
  } catch (error) {
    return tratarErro(res, error, 'criar inscrição', mensagens);
  }
};

export const listarMinhas = async (req, res) => {
  try {
    const filtros = filtrosMinhasSchema.parse(req.query);
    const resultado = await InscricaoModel.buscarPorUsuario(req.usuario.id, filtros);

    return res.json(resultado);
  } catch (error) {
    return tratarErro(res, error, 'listar inscrição', mensagens);
  }
};

export const listarMinhasFilas = async (req, res) => {
  try {
    const filas = await InscricaoModel.buscarMinhasFilas(req.usuario.id);

    return res.json({ data: filas });
  } catch (error) {
    return tratarErro(res, error, 'listar lista de espera', mensagens);
  }
};

export const sairDaFila = async (req, res) => {
  const eventoId = obterId(req.params.eventoId);

  if (!eventoId) {
    return res.status(400).json({ error: 'ID de evento inválido' });
  }

  try {
    await InscricaoModel.sairDaFila(eventoId, req.usuario.id);

    return res.json({ message: 'Você saiu da lista de espera' });
  } catch (error) {
    return tratarErro(res, error, 'sair da lista de espera', mensagens);
  }
};

export const listarPorEvento = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de evento inválido' });
  }

  try {
    const resultado = await InscricaoModel.buscarPorEvento(id, req.usuario.id);

    return res.json(resultado);
  } catch (error) {
    return tratarErro(res, error, 'listar inscrição', mensagens);
  }
};

export const listarEsperaDoEvento = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de evento inválido' });
  }

  try {
    const fila = await InscricaoModel.buscarListaEspera(id, req.usuario.id);

    return res.json({ data: fila });
  } catch (error) {
    return tratarErro(res, error, 'listar lista de espera', mensagens);
  }
};

export const cancelar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de inscrição inválido' });
  }

  try {
    const { promovido } = await InscricaoModel.cancelar(id, req.usuario.id);

    return res.json({
      message: promovido
        ? 'Inscrição cancelada. A próxima pessoa da lista de espera foi promovida.'
        : 'Inscrição cancelada. Vaga liberada.',
    });
  } catch (error) {
    return tratarErro(res, error, 'cancelar inscrição', mensagens);
  }
};

export const checkin = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de inscrição inválido' });
  }

  try {
    const inscricao = await InscricaoModel.checkin(id, req.usuario.id);

    return res.json({
      message: 'Check-in realizado com sucesso',
      data: inscricao,
    });
  } catch (error) {
    return tratarErro(res, error, 'realizar check-in', mensagens);
  }
};
