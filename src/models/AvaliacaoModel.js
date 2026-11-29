import { prisma } from '../lib/services/prismaClient.js';
import { criarErro } from '../lib/helpers/erros.js';
import { z } from 'zod';

export const avaliacaoSchema = z.object({
  eventoId: z.number().int().positive(),
  nota: z.number().int().min(1).max(5),
  comentario: z.string().optional(),
}).strict();

export const atualizacaoAvaliacaoSchema = z.object({
  nota: z.number().int().min(1).max(5),
  comentario: z.string().optional(),
}).strict();

const autor = {
  usuario: { select: { id: true, nome: true } },
};

export default class AvaliacaoModel {
  constructor({ id = null, eventoId, usuarioId, nota, comentario } = {}) {
    this.id = id;
    this.eventoId = eventoId;
    this.usuarioId = usuarioId;
    this.nota = nota;
    this.comentario = comentario;
  }

  // RN: só avalia quem fez check-in (PRESENTE), uma vez por evento
  async criar() {
    const evento = await prisma.evento.findUnique({ where: { id: this.eventoId } });

    if (!evento) {
      throw criarErro(404, 'Evento não encontrado');
    }

    const inscricao = await prisma.inscricao.findFirst({
      where: {
        eventoId: this.eventoId,
        usuarioId: this.usuarioId,
        status: 'PRESENTE',
      },
    });

    if (!inscricao) {
      throw criarErro(403, 'Apenas participantes presentes podem avaliar este evento');
    }

    const existente = await prisma.avaliacao.findUnique({
      where: {
        eventoId_usuarioId: { eventoId: this.eventoId, usuarioId: this.usuarioId },
      },
    });

    if (existente) {
      throw criarErro(409, 'Você já avaliou este evento');
    }

    return prisma.avaliacao.create({
      data: {
        eventoId: this.eventoId,
        usuarioId: this.usuarioId,
        nota: this.nota,
        comentario: this.comentario,
      },
      include: autor,
    });
  }

  async atualizar() {
    return prisma.avaliacao.update({
      where: { id: this.id },
      data: { nota: this.nota, comentario: this.comentario },
      include: autor,
    });
  }

  async deletar() {
    return prisma.avaliacao.delete({ where: { id: this.id } });
  }

  // Lista as avaliações de um evento já com a média das notas
  static async buscarPorEvento(eventoId) {
    const evento = await prisma.evento.findUnique({ where: { id: eventoId } });

    if (!evento) {
      throw criarErro(404, 'Evento não encontrado');
    }

    const avaliacoes = await prisma.avaliacao.findMany({
      where: { eventoId },
      include: autor,
      orderBy: { criadoEm: 'desc' },
    });

    const soma = avaliacoes.reduce((total, avaliacao) => total + avaliacao.nota, 0);
    const media = avaliacoes.length > 0 ? soma / avaliacoes.length : 0;

    return {
      data: avaliacoes,
      mediaAvaliacao: Number(media.toFixed(2)),
      total: avaliacoes.length,
    };
  }

  // Traz também o organizador do evento, usado na checagem de permissão
  static async buscarPorId(id) {
    return prisma.avaliacao.findUnique({
      where: { id },
      include: {
        ...autor,
        evento: { select: { id: true, titulo: true, organizadorId: true } },
      },
    });
  }
}
