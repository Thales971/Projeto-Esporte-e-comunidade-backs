
import { prisma } from '../lib/services/prismaClient.js';
import { criarErro } from '../lib/helpers/erros.js';
import { z } from 'zod';

const MINUTO = 60 * 1000;

export const reservaSchema = z.object({
  localId: z.number().int().positive(),
  dataHoraInicio: z.string().datetime({ offset: true }),
  dataHoraFim: z.string().datetime({ offset: true }),
}).strict().refine(
  (dados) => new Date(dados.dataHoraFim) > new Date(dados.dataHoraInicio),
  { message: 'O horário final deve ser posterior ao inicial' }
);

export const filtrosReservaSchema = z.object({
  status: z.enum(['PENDENTE', 'CONFIRMADA', 'CANCELADA']).optional(),
  periodo: z.enum(['proximas', 'passadas']).optional(),
}).strict();

const calcularFimEvento = (evento) =>
  new Date(evento.dataHora.getTime() + evento.duracaoMin * MINUTO);

export default class ReservaModel {
  // Criar uma reserva de quadra
  static async criar(dados, usuarioId) {
    const inicio = new Date(dados.dataHoraInicio);
    const fim = new Date(dados.dataHoraFim);

    if (inicio <= new Date()) {
      throw criarErro(400, 'A reserva deve ser para uma data futura');
    }

    if (fim - inicio > 24 * 60 * MINUTO) {
      throw criarErro(400, 'A reserva não pode ultrapassar 24 horas');
    }

    return prisma.$transaction(async (tx) => {
      // Evita duas reservas simultâneas para a mesma quadra
      await tx.$queryRaw`
        SELECT id FROM "locais"
        WHERE id = ${dados.localId}
        FOR UPDATE
      `;

      const local = await tx.local.findUnique({
        where: { id: dados.localId },
      });

      if (!local) {
        throw criarErro(404, 'Quadra não encontrada');
      }

      if (!local.ativo) {
        throw criarErro(400, 'Esta quadra está indisponível');
      }

      // Verifica conflito com outras reservas
      const reservas = await tx.reserva.findMany({
        where: {
          localId: dados.localId,
          status: { in: ['PENDENTE', 'CONFIRMADA'] },
          dataHoraInicio: { lt: fim },
          dataHoraFim: { gt: inicio },
        },
      });

      if (reservas.length > 0) {
        throw criarErro(409, 'Este horário já possui uma reserva');
      }

      // Verifica conflito com eventos existentes
      const eventos = await tx.evento.findMany({
        where: {
          localId: dados.localId,
          status: { not: 'CANCELADO' },
          dataHora: {
            lt: fim,
            gt: new Date(inicio.getTime() - 24 * 60 * MINUTO),
          },
        },
      });

      const conflitoEvento = eventos.some((evento) => {
        const fimEvento = calcularFimEvento(evento);
        return evento.dataHora < fim && fimEvento > inicio;
      });

      if (conflitoEvento) {
        throw criarErro(409, 'Este horário já está ocupado por um evento');
      }

      const duracaoHoras = (fim - inicio) / (60 * MINUTO);
      const valorTotal = Number(local.precoHora ?? 0) * duracaoHoras;

      return tx.reserva.create({
        data: {
          localId: dados.localId,
          usuarioId,
          dataHoraInicio: inicio,
          dataHoraFim: fim,
          valorTotal,
          status: 'PENDENTE',
        },
        include: {
          local: true,
          usuario: {
            select: { id: true, nome: true },
          },
        },
      });
    });
  }

  // Listar reservas do usuário
  static async buscarPorUsuario(usuarioId, { status, periodo } = {}) {
    const where = { usuarioId };
    if (status) where.status = status;
    if (periodo === 'proximas') where.dataHoraInicio = { gt: new Date() };
    if (periodo === 'passadas') where.dataHoraInicio = { lte: new Date() };

    return prisma.reserva.findMany({
      where,
      include: { local: true },
      orderBy: { dataHoraInicio: 'asc' },
    });
  }

  // Cancelar uma reserva
  static async cancelar(id, usuarioId) {
    const reserva = await prisma.reserva.findUnique({
      where: { id },
    });

    if (!reserva) {
      throw criarErro(404, 'Reserva não encontrada');
    }

    if (reserva.usuarioId !== usuarioId) {
      throw criarErro(403, 'Você não pode cancelar esta reserva');
    }

    if (reserva.status === 'CANCELADA') {
      throw criarErro(400, 'Esta reserva já foi cancelada');
    }

    if (reserva.dataHoraInicio <= new Date()) {
      throw criarErro(400, 'Não é possível cancelar uma reserva que já começou');
    }

    return prisma.reserva.update({
      where: { id },
      data: { status: 'CANCELADA' },
    });
  }
}
