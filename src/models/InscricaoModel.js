import { prisma } from '../lib/services/prismaClient.js';
import { criarErro } from '../lib/helpers/erros.js';
import { paginate, paginatedResponse } from '../lib/helpers/pagination.js';
import { z } from 'zod';

export const inscricaoSchema = z.object({
  eventoId: z.number().int().positive(),
}).strict();

const eventoResumo = {
  evento: {
    select: { id: true, titulo: true, dataHora: true },
  },
};

// Remove alguém da lista de espera e "sobe" a posição de quem estava atrás
const removerDaFila = async (tx, entrada) => {
  await tx.listaEspera.delete({ where: { id: entrada.id } });

  await tx.listaEspera.updateMany({
    where: {
      eventoId: entrada.eventoId,
      posicao: { gt: entrada.posicao },
    },
    data: { posicao: { decrement: 1 } },
  });
};

const proximoDaFila = (tx, eventoId) =>
  tx.listaEspera.findFirst({
    where: { eventoId },
    orderBy: [{ posicao: 'asc' }, { dataEntrada: 'asc' }],
  });

// Confirma uma inscrição: reativa a cancelada ou cria uma nova
const confirmarInscricao = (tx, eventoId, usuarioId, existente, include) => {
  if (existente) {
    return tx.inscricao.update({
      where: { id: existente.id },
      data: {
        status: 'CONFIRMADO',
        dataInscricao: new Date(),
        checkinEm: null,
        observacao: null,
      },
      include,
    });
  }

  return tx.inscricao.create({
    data: { eventoId, usuarioId, status: 'CONFIRMADO' },
    include,
  });
};

// Garante que o evento existe, está ativo e ainda não aconteceu
const validarEventoAberto = (evento) => {
  if (!evento) {
    throw criarErro(404, 'Evento não encontrado');
  }

  if (evento.status !== 'ATIVO') {
    throw criarErro(400, 'Evento não está ativo');
  }

  if (new Date(evento.dataHora) <= new Date()) {
    throw criarErro(400, 'Evento já ocorreu');
  }
};

export default class InscricaoModel {
  // Fluxo de negócio 1: inscrição com controle de vagas e lista de espera.
  // Tudo roda em uma transação para duas pessoas não pegarem a mesma vaga.
  static async inscrever(eventoId, usuarioId) {
    return prisma.$transaction(async (tx) => {
      const evento = await tx.evento.findUnique({ where: { id: eventoId } });
      validarEventoAberto(evento);

      const naFila = await tx.listaEspera.findUnique({
        where: { eventoId_usuarioId: { eventoId, usuarioId } },
      });

      if (naFila) {
        throw criarErro(409, 'Você já está na lista de espera deste evento');
      }

      const existente = await tx.inscricao.findUnique({
        where: { eventoId_usuarioId: { eventoId, usuarioId } },
      });

      // RN: inscrições confirmadas ou com presença não podem ser duplicadas
      if (existente && existente.status !== 'CANCELADO') {
        throw criarErro(409, 'Você já possui uma inscrição neste evento');
      }

      // Reserva uma vaga de forma atômica (só decrementa se ainda houver vaga)
      const vagaReservada = await tx.evento.updateMany({
        where: {
          id: eventoId,
          status: 'ATIVO',
          dataHora: { gt: new Date() },
          vagasDisponiveis: { gt: 0 },
        },
        data: { vagasDisponiveis: { decrement: 1 } },
      });

      if (vagaReservada.count === 1) {
        const inscricao = await confirmarInscricao(tx, eventoId, usuarioId, existente, eventoResumo);

        return { listaEspera: false, inscricao };
      }

      // A vaga não foi reservada: confere se o evento mudou nesse meio tempo
      const eventoAtual = await tx.evento.findUnique({ where: { id: eventoId } });
      validarEventoAberto(eventoAtual);

      // RN: evento lotado -> participante vai para a lista de espera
      const ultimaPosicao = await tx.listaEspera.aggregate({
        where: { eventoId },
        _max: { posicao: true },
      });

      const posicao = (ultimaPosicao._max.posicao ?? 0) + 1;

      await tx.listaEspera.create({
        data: { eventoId, usuarioId, posicao },
      });

      return { listaEspera: true, eventoId, posicao };
    });
  }

  // Fluxo de negócio 2: cancelamento com promoção automática da lista de espera.
  // Pode cancelar: o próprio participante ou o organizador dono do evento.
  static async cancelar(id, usuarioId) {
    return prisma.$transaction(async (tx) => {
      const inscricao = await tx.inscricao.findUnique({
        where: { id },
        include: { evento: { select: { organizadorId: true } } },
      });

      if (!inscricao) {
        throw criarErro(404, 'Inscrição não encontrada');
      }

      if (inscricao.usuarioId !== usuarioId && inscricao.evento.organizadorId !== usuarioId) {
        throw criarErro(403, 'Acesso negado');
      }

      if (inscricao.status !== 'CONFIRMADO') {
        throw criarErro(400, 'Esta inscrição não pode ser cancelada');
      }

      // Impede dois cancelamentos simultâneos da mesma inscrição
      const cancelamento = await tx.inscricao.updateMany({
        where: { id, status: 'CONFIRMADO' },
        data: { status: 'CANCELADO' },
      });

      if (cancelamento.count === 0) {
        throw criarErro(409, 'Esta inscrição já foi alterada ou cancelada');
      }

      const { eventoId } = inscricao;
      let proximo = await proximoDaFila(tx, eventoId);
      let promovido = false;

      while (proximo) {
        const inscricaoAnterior = await tx.inscricao.findUnique({
          where: { eventoId_usuarioId: { eventoId, usuarioId: proximo.usuarioId } },
        });

        // Se a pessoa da fila já tem inscrição ativa, só remove a entrada antiga da fila
        if (inscricaoAnterior && inscricaoAnterior.status !== 'CANCELADO') {
          await removerDaFila(tx, proximo);
          proximo = await proximoDaFila(tx, eventoId);
          continue;
        }

        await confirmarInscricao(tx, eventoId, proximo.usuarioId, inscricaoAnterior);
        await removerDaFila(tx, proximo);

        promovido = true;
        break;
      }

      // Se ninguém foi promovido, a vaga volta a ficar disponível
      if (!promovido) {
        await tx.evento.update({
          where: { id: eventoId },
          data: { vagasDisponiveis: { increment: 1 } },
        });
      }

      return { promovido };
    });
  }

  // Check-in: somente o organizador dono do evento
  static async checkin(id, organizadorId) {
    const inscricao = await prisma.inscricao.findUnique({
      where: { id },
      include: { evento: true },
    });

    if (!inscricao) {
      throw criarErro(404, 'Inscrição não encontrada');
    }

    if (inscricao.evento.organizadorId !== organizadorId) {
      throw criarErro(403, 'Apenas o organizador pode fazer check-in');
    }

    if (inscricao.status !== 'CONFIRMADO') {
      throw criarErro(400, 'Esta inscrição não está confirmada ou já possui check-in');
    }

    const resultado = await prisma.inscricao.updateMany({
      where: { id, status: 'CONFIRMADO' },
      data: { status: 'PRESENTE', checkinEm: new Date() },
    });

    if (resultado.count === 0) {
      throw criarErro(409, 'O check-in já foi realizado ou a inscrição foi alterada');
    }

    return prisma.inscricao.findUnique({
      where: { id },
      include: { usuario: { select: { id: true, nome: true } } },
    });
  }

  static async buscarPorUsuario(usuarioId, { page, limit }) {
    const where = { usuarioId };

    const [inscricoes, total] = await Promise.all([
      prisma.inscricao.findMany({
        where,
        ...paginate(page, limit),
        include: {
          evento: { include: { categoria: true, local: true } },
        },
        orderBy: { dataInscricao: 'desc' },
      }),
      prisma.inscricao.count({ where }),
    ]);

    return paginatedResponse(inscricoes, total, page, limit);
  }

  // Lista de inscritos: somente o organizador dono do evento
  static async buscarPorEvento(eventoId, organizadorId) {
    const evento = await prisma.evento.findUnique({ where: { id: eventoId } });

    if (!evento) {
      throw criarErro(404, 'Evento não encontrado');
    }

    if (evento.organizadorId !== organizadorId) {
      throw criarErro(403, 'Acesso negado');
    }

    return prisma.inscricao.findMany({
      where: { eventoId },
      include: {
        usuario: { select: { id: true, nome: true, email: true } },
      },
      orderBy: { dataInscricao: 'asc' },
    });
  }
}
