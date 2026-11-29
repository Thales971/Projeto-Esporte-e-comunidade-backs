import { prisma } from '../lib/services/prismaClient.js';
import { criarErro } from '../lib/helpers/erros.js';
import { paginate, paginatedResponse, paginacaoCampos } from '../lib/helpers/pagination.js';
import { z } from 'zod';

export const filtrosNotificacaoSchema = z.object({
  naoLidas: z.enum(['true', 'false']).optional(),
  ...paginacaoCampos,
});

export default class NotificacaoModel {
  // Recebe "db" para poder ser usada dentro de uma transação (tx) ou fora dela (prisma)
  static async criar(db, { usuarioId, eventoId = null, tipo, titulo, mensagem }) {
    return db.notificacao.create({
      data: { usuarioId, eventoId, tipo, titulo, mensagem },
    });
  }

  static async criarVarias(db, usuarioIds, { eventoId = null, tipo, titulo, mensagem }) {
    if (usuarioIds.length === 0) return { count: 0 };

    return db.notificacao.createMany({
      data: usuarioIds.map((usuarioId) => ({ usuarioId, eventoId, tipo, titulo, mensagem })),
    });
  }

  static async buscarPorUsuario(usuarioId, { naoLidas, page, limit }) {
    const where = { usuarioId };

    if (naoLidas === 'true') {
      where.lidaEm = null;
    }

    const [notificacoes, total, totalNaoLidas] = await Promise.all([
      prisma.notificacao.findMany({
        where,
        ...paginate(page, limit),
        orderBy: { criadoEm: 'desc' },
        include: { evento: { select: { id: true, titulo: true, dataHora: true } } },
      }),
      prisma.notificacao.count({ where }),
      prisma.notificacao.count({ where: { usuarioId, lidaEm: null } }),
    ]);

    return { ...paginatedResponse(notificacoes, total, page, limit), naoLidas: totalNaoLidas };
  }

  static async marcarComoLida(id, usuarioId) {
    const notificacao = await prisma.notificacao.findUnique({ where: { id } });

    if (!notificacao) {
      throw criarErro(404, 'Notificação não encontrada');
    }

    if (notificacao.usuarioId !== usuarioId) {
      throw criarErro(403, 'Acesso negado');
    }

    return prisma.notificacao.update({
      where: { id },
      data: { lidaEm: notificacao.lidaEm ?? new Date() },
    });
  }

  static async marcarTodasComoLidas(usuarioId) {
    return prisma.notificacao.updateMany({
      where: { usuarioId, lidaEm: null },
      data: { lidaEm: new Date() },
    });
  }
}
