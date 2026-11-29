import AvaliacaoModel, { avaliacaoSchema, atualizacaoAvaliacaoSchema, filtrosAvaliacaoSchema } from '../models/AvaliacaoModel.js';
import { obterId, tratarErro } from '../lib/helpers/erros.js';

const mensagens = {
  naoEncontrado: 'Avaliação não encontrada',
  duplicado: 'Você já avaliou este evento',
  vinculado: 'Não foi possível realizar a operação devido a registros vinculados',
};

// Criar avaliação (somente participante que fez check-in)
export const criar = async (req, res) => {
  try {
    const dados = avaliacaoSchema.parse(req.body);
    const avaliacao = new AvaliacaoModel({ ...dados, usuarioId: req.usuario.id });
    const data = await avaliacao.criar();

    return res.status(201).json({
      message: 'Avaliação registrada com sucesso',
      data,
    });
  } catch (error) {
    return tratarErro(res, error, 'criar avaliação', mensagens);
  }
};

// Listar avaliações de um evento (com média)
export const listarPorEvento = async (req, res) => {
  const eventoId = obterId(req.params.id);

  if (!eventoId) {
    return res.status(400).json({ error: 'ID de evento inválido' });
  }

  try {
    const filtros = filtrosAvaliacaoSchema.parse(req.query);
    const resultado = await AvaliacaoModel.buscarPorEvento(eventoId, filtros);

    return res.json(resultado);
  } catch (error) {
    return tratarErro(res, error, 'listar avaliação', mensagens);
  }
};

// Buscar avaliação por ID
export const buscarPorId = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de avaliação inválido' });
  }

  try {
    const avaliacao = await AvaliacaoModel.buscarPorId(id);

    if (!avaliacao) {
      return res.status(404).json({ error: 'Avaliação não encontrada' });
    }

    const { organizadorId, ...evento } = avaliacao.evento;

    return res.json({ data: { ...avaliacao, evento } });
  } catch (error) {
    return tratarErro(res, error, 'buscar avaliação', mensagens);
  }
};

// Atualizar avaliação (somente o autor)
export const atualizar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de avaliação inválido' });
  }

  try {
    const dados = atualizacaoAvaliacaoSchema.parse(req.body);
    const avaliacao = await AvaliacaoModel.buscarPorId(id);

    if (!avaliacao) {
      return res.status(404).json({ error: 'Avaliação não encontrada' });
    }

    if (avaliacao.usuarioId !== req.usuario.id) {
      return res.status(403).json({ error: 'Apenas o autor pode editar esta avaliação' });
    }

    const data = await new AvaliacaoModel({ ...dados, id }).atualizar();

    return res.json({
      message: 'Avaliação atualizada com sucesso',
      data,
    });
  } catch (error) {
    return tratarErro(res, error, 'atualizar avaliação', mensagens);
  }
};

// Excluir avaliação (o autor ou o organizador dono do evento, para moderar)
export const deletar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de avaliação inválido' });
  }

  try {
    const avaliacao = await AvaliacaoModel.buscarPorId(id);

    if (!avaliacao) {
      return res.status(404).json({ error: 'Avaliação não encontrada' });
    }

    const ehAutor = avaliacao.usuarioId === req.usuario.id;
    const ehOrganizadorDoEvento = avaliacao.evento.organizadorId === req.usuario.id;

    if (!ehAutor && !ehOrganizadorDoEvento) {
      return res.status(403).json({ error: 'Apenas o autor ou o organizador do evento pode excluir esta avaliação' });
    }

    await new AvaliacaoModel({ id }).deletar();

    return res.json({ message: 'Avaliação excluída com sucesso' });
  } catch (error) {
    return tratarErro(res, error, 'excluir avaliação', mensagens);
  }
};
