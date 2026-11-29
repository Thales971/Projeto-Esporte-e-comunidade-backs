import { prisma } from '../lib/services/prismaClient.js';
import { criarErro } from '../lib/helpers/erros.js';
import { paginate, paginatedResponse, paginacaoCampos } from '../lib/helpers/pagination.js';
import NotificacaoModel from './NotificacaoModel.js';
import { z } from 'zod';

export const inscricaoSchema = z.object({
  eventoId: z.number().int().positive(),
}).strict();

export const filtrosMinhasSchema = z.object({
  status: z.enum(['CONFIRMADO', 'CANCELADO', 'PRESENTE']).optional(),
  periodo: z.enum(['proximas', 'passadas']).optional(),
  ...paginacaoCampos,
});

// Dados do atleta mostrados nas listas do organizador ("Goleiro • Mensalista")
const atletaResumo = {
  select: { id: true, nome: true, fotoUrl: true, posicao: true, vinculo: true },
};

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
const confirmarInscricao = (tx, eventoId, usuarioId, existente, include, origem = 'DIRETA') => {
  if (existente) {
    return tx.inscricao.update({
      where: { id: existente.id },
      data: {
        status: 'CONFIRMADO',
        origem,
        dataInscricao: new Date(),
        checkinEm: null,
        canceladaEm: null,
        canceladaPorId: null,
        observacao: null,
      },
      include,
    });
  }

  return tx.inscricao.create({
    data: { eventoId, usuarioId, status: 'CONFIRMADO', origem },
    include,
  });
};

// Trava a linha do evento até o fim da transação (SELECT ... FOR UPDATE).
// Assim duas inscrições/cancelamentos simultâneos no mesmo evento esperam um ao outro
// e nunca pegam a mesma vaga ou a mesma posição na fila. A consulta é parametrizada.
export const travarEvento = (tx, eventoId) =>
  tx.$queryRaw`SELECT id FROM "eventos" WHERE id = ${eventoId} FOR UPDATE`;

const MINUTO = 60 * 1000;
const calcularFim = (evento) => new Date(evento.dataHora.getTime() + evento.duracaoMin * MINUTO);

// RN: o atleta não pode estar em dois eventos ao mesmo tempo
const validarAgendaDoAtleta = async (tx, evento, usuarioId) => {
  const inicio = evento.dataHora;
  const fim = calcularFim(evento);

  const outras = await tx.inscricao.findMany({
    where: {
      usuarioId,
      status: { in: ['CONFIRMADO', 'PRESENTE'] },
      evento: {
        id: { not: evento.id },
        status: 'ATIVO',
        dataHora: { lt: fim, gt: new Date(inicio.getTime() - 1440 * MINUTO) },
      },
    },
    include: { evento: { select: { id: true, titulo: true, dataHora: true, duracaoMin: true } } },
  });

  const conflito = outras.find((inscricao) => calcularFim(inscricao.evento) > inicio);

  if (conflito) {
    throw criarErro(409, `Você já está inscrito em "${conflito.evento.titulo}" no mesmo horário`);
  }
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
      await travarEvento(tx, eventoId);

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

      await validarAgendaDoAtleta(tx, evento, usuarioId);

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

        await NotificacaoModel.criar(tx, {
          usuarioId,
          eventoId,
          tipo: 'INSCRICAO_CONFIRMADA',
          titulo: 'Inscrição confirmada!',
          mensagem: `Sua vaga em "${evento.titulo}" foi reservada.`,
        });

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

      await NotificacaoModel.criar(tx, {
        usuarioId,
        eventoId,
        tipo: 'LISTA_ESPERA',
        titulo: 'Você entrou na lista de espera',
        mensagem: `"${evento.titulo}" está lotado. Você é o ${posicao}º da fila e será avisado se uma vaga abrir.`,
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
        include: { evento: { select: { organizadorId: true, titulo: true, dataHora: true } } },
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

      // RN: depois que o evento começou não dá mais para cancelar (a vaga não seria reaproveitada)
      if (inscricao.evento.dataHora <= new Date()) {
        throw criarErro(400, 'Não é possível cancelar a inscrição depois que o evento começou');
      }

      await travarEvento(tx, inscricao.eventoId);

      // Impede dois cancelamentos simultâneos da mesma inscrição
      const cancelamento = await tx.inscricao.updateMany({
        where: { id, status: 'CONFIRMADO' },
        data: { status: 'CANCELADO', canceladaEm: new Date(), canceladaPorId: usuarioId },
      });

      if (cancelamento.count === 0) {
        throw criarErro(409, 'Esta inscrição já foi alterada ou cancelada');
      }

      const { eventoId } = inscricao;
      const { titulo } = inscricao.evento;

      // Se foi o organizador que removeu o atleta, o atleta é avisado
      if (inscricao.usuarioId !== usuarioId) {
        await NotificacaoModel.criar(tx, {
          usuarioId: inscricao.usuarioId,
          eventoId,
          tipo: 'INSCRICAO_CANCELADA',
          titulo: 'Inscrição cancelada pelo organizador',
          mensagem: `Sua inscrição em "${titulo}" foi cancelada pelo organizador.`,
        });
      }

      let proximo = await proximoDaFila(tx, eventoId);
      let promovidoId = null;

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

        await confirmarInscricao(tx, eventoId, proximo.usuarioId, inscricaoAnterior, undefined, 'LISTA_ESPERA');
        await removerDaFila(tx, proximo);

        // RN: quem sai da fila é avisado na hora
        await NotificacaoModel.criar(tx, {
          usuarioId: proximo.usuarioId,
          eventoId,
          tipo: 'PROMOVIDO_DA_FILA',
          titulo: 'Vaga liberada: você está confirmado!',
          mensagem: `Uma vaga abriu em "${titulo}" e você saiu da lista de espera. Sua presença está confirmada.`,
        });

        promovidoId = proximo.usuarioId;
        break;
      }

      // Se ninguém foi promovido, a vaga volta a ficar disponível
      if (!promovidoId) {
        await tx.evento.update({
          where: { id: eventoId },
          data: { vagasDisponiveis: { increment: 1 } },
        });
      }

      return { promovido: Boolean(promovidoId), promovidoId };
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

    // RN: o check-in abre 1 hora antes do início e fecha quando o evento termina
    const agora = new Date();
    const abertura = new Date(inscricao.evento.dataHora.getTime() - 60 * MINUTO);

    if (agora < abertura) {
      throw criarErro(400, 'O check-in abre 1 hora antes do início do evento');
    }

    if (agora > calcularFim(inscricao.evento)) {
      throw criarErro(400, 'O check-in deste evento já foi encerrado');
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

  // "Minhas Atividades": filtros por status e por próximas/passadas
  static async buscarPorUsuario(usuarioId, { status, periodo, page, limit }) {
    const where = { usuarioId };

    if (status) {
      where.status = status;
    }

    if (periodo === 'proximas') {
      where.evento = { dataHora: { gt: new Date() } };
    }

    if (periodo === 'passadas') {
      where.evento = { dataHora: { lte: new Date() } };
    }

    const [inscricoes, total] = await Promise.all([
      prisma.inscricao.findMany({
        where,
        ...paginate(page, limit),
        include: {
          evento: {
            include: {
              categoria: true,
              local: true,
              organizador: { select: { id: true, nome: true } },
            },
          },
        },
        orderBy: { dataInscricao: 'desc' },
      }),
      prisma.inscricao.count({ where }),
    ]);

    return paginatedResponse(inscricoes, total, page, limit);
  }

  // Lista de inscritos + resumo: somente o organizador dono do evento
  static async buscarPorEvento(eventoId, organizadorId) {
    const evento = await prisma.evento.findUnique({ where: { id: eventoId } });

    if (!evento) {
      throw criarErro(404, 'Evento não encontrado');
    }

    if (evento.organizadorId !== organizadorId) {
      throw criarErro(403, 'Acesso negado');
    }

    const [inscricoes, naListaEspera] = await Promise.all([
      prisma.inscricao.findMany({
        where: { eventoId },
        include: {
          usuario: { select: { ...atletaResumo.select, email: true } },
        },
        orderBy: { dataInscricao: 'asc' },
      }),
      prisma.listaEspera.count({ where: { eventoId } }),
    ]);

    const contar = (status) => inscricoes.filter((inscricao) => inscricao.status === status).length;

    // Números do topo da tela do organizador ("Check-in 11/16", "Lista de espera 4")
    const resumo = {
      vagasTotal: evento.vagasTotal,
      confirmados: contar('CONFIRMADO') + contar('PRESENTE'),
      presentes: contar('PRESENTE'),
      cancelados: contar('CANCELADO'),
      naListaEspera,
    };

    return { data: inscricoes, resumo };
  }

  // Fila de espera de um evento (somente o organizador dono do evento)
  static async buscarListaEspera(eventoId, organizadorId) {
    const evento = await prisma.evento.findUnique({ where: { id: eventoId } });

    if (!evento) {
      throw criarErro(404, 'Evento não encontrado');
    }

    if (evento.organizadorId !== organizadorId) {
      throw criarErro(403, 'Acesso negado');
    }

    return prisma.listaEspera.findMany({
      where: { eventoId },
      include: { usuario: atletaResumo },
      orderBy: { posicao: 'asc' },
    });
  }

  // Filas em que o atleta logado está ("Na fila de espera" em Minhas Atividades)
  static async buscarMinhasFilas(usuarioId) {
    return prisma.listaEspera.findMany({
      where: { usuarioId },
      include: {
        evento: { include: { categoria: true, local: true } },
      },
      orderBy: { dataEntrada: 'desc' },
    });
  }

  // O atleta desiste da lista de espera e quem estava atrás sobe uma posição
  static async sairDaFila(eventoId, usuarioId) {
    return prisma.$transaction(async (tx) => {
      const entrada = await tx.listaEspera.findUnique({
        where: { eventoId_usuarioId: { eventoId, usuarioId } },
      });

      if (!entrada) {
        throw criarErro(404, 'Você não está na lista de espera deste evento');
      }

      await removerDaFila(tx, entrada);
    });
  }
}
