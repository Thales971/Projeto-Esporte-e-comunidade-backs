import EventoModel, { eventoSchema, filtrosEventoSchema, cancelamentoSchema } from '../models/EventoModel.js';
import { obterId, tratarErro } from '../lib/helpers/erros.js';
import { paginacaoSchema } from '../lib/helpers/pagination.js';

const mensagens = {
  naoEncontrado: 'Evento não encontrado',
  duplicado: 'Conflito ao processar o evento',
  vinculado: 'Não é possível realizar esta operação devido a registros vinculados',
};

// Listar eventos (com filtros e paginação)
export const listar = async (req, res) => {
  try {
    const filtros = filtrosEventoSchema.parse(req.query);
    const resultado = await EventoModel.buscarTodos(filtros);

    return res.json(resultado);
  } catch (error) {
    return tratarErro(res, error, 'listar evento', mensagens);
  }
};

// Buscar evento por ID
export const buscarPorId = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de evento inválido' });
  }

  try {
    const evento = await EventoModel.buscarPorId(id);

    if (!evento) {
      return res.status(404).json({ error: 'Evento não encontrado' });
    }

    return res.json({ data: evento });
  } catch (error) {
    return tratarErro(res, error, 'buscar evento', mensagens);
  }
};

// Criar evento (o organizador é sempre o usuário logado)
export const criar = async (req, res) => {
  try {
    const dados = eventoSchema.parse(req.body);
    const evento = new EventoModel({ ...dados, organizadorId: req.usuario.id });
    const data = await evento.criar();

    return res.status(201).json({
      message: 'Evento criado com sucesso',
      data,
    });
  } catch (error) {
    return tratarErro(res, error, 'criar evento', mensagens);
  }
};

// Atualizar evento (somente o organizador dono do evento)
export const atualizar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de evento inválido' });
  }

  try {
    const eventoAtual = await EventoModel.buscarPorId(id);

    if (!eventoAtual) {
      return res.status(404).json({ error: 'Evento não encontrado' });
    }

    if (eventoAtual.organizadorId !== req.usuario.id) {
      return res.status(403).json({ error: 'Apenas o organizador pode editar este evento' });
    }

    const dados = eventoSchema.parse(req.body);
    const evento = new EventoModel({ ...dados, id });
    const data = await evento.atualizar(eventoAtual);

    return res.json({
      message: 'Evento atualizado com sucesso',
      data,
    });
  } catch (error) {
    return tratarErro(res, error, 'atualizar evento', mensagens);
  }
};

// Excluir evento (somente o organizador dono do evento)
export const deletar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de evento inválido' });
  }

  try {
    const evento = await EventoModel.buscarPorId(id);

    if (!evento) {
      return res.status(404).json({ error: 'Evento não encontrado' });
    }

    if (evento.organizadorId !== req.usuario.id) {
      return res.status(403).json({ error: 'Apenas o organizador pode excluir este evento' });
    }

    await new EventoModel({ id }).deletar();

    return res.json({ message: 'Evento excluído com sucesso' });
  } catch (error) {
    return tratarErro(res, error, 'excluir evento', mensagens);
  }
};

// Cancelar evento (cancela inscrições, esvazia a fila e notifica os atletas)
export const cancelar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de evento inválido' });
  }

  try {
    const { motivo } = cancelamentoSchema.parse(req.body ?? {});
    const resultado = await EventoModel.cancelar(id, req.usuario.id, motivo);

    return res.json({
      message: 'Evento cancelado. Os participantes foram notificados.',
      data: resultado,
    });
  } catch (error) {
    return tratarErro(res, error, 'cancelar evento', mensagens);
  }
};

// Finalizar evento que já começou
export const finalizar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de evento inválido' });
  }

  try {
    const evento = await EventoModel.finalizar(id, req.usuario.id);

    return res.json({
      message: 'Evento finalizado com sucesso',
      data: evento,
    });
  } catch (error) {
    return tratarErro(res, error, 'finalizar evento', mensagens);
  }
};

// Contadores da tela "Explorar" (atividades hoje e vagas abertas)
export const resumo = async (req, res) => {
  try {
    const data = await EventoModel.resumo();

    return res.json({ data });
  } catch (error) {
    return tratarErro(res, error, 'buscar resumo de eventos', mensagens);
  }
};

// Listar eventos do organizador autenticado
export const meusEventos = async (req, res) => {
  try {
    const paginacao = paginacaoSchema.parse(req.query);
    const resultado = await EventoModel.buscarPorOrganizador(req.usuario.id, paginacao);

    return res.json(resultado);
  } catch (error) {
    return tratarErro(res, error, 'listar eventos do organizador', mensagens);
  }
};
