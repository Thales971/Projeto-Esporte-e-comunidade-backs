import { prisma } from '../lib/services/prismaClient.js';

export default class DashboardModel {
  static async estatisticas() {
    const [
      totalEventos,
      totalInscricoes,
      totalUsuarios,
      totalCategorias,
      eventosPorCategoria,
    ] = await Promise.all([
      prisma.evento.count(),
      prisma.inscricao.count(),
      prisma.usuario.count(),
      // Conta só as categorias que já possuem eventos
      prisma.categoria.count({ where: { eventos: { some: {} } } }),
      prisma.evento.groupBy({ by: ['categoriaId'], _count: true }),
    ]);

    return {
      totalEventos,
      totalInscricoes,
      totalUsuarios,
      totalCategorias,
      eventosPorCategoria,
    };
  }

  // Os 5 eventos com mais inscrições
  static async eventosPopulares() {
    return prisma.evento.findMany({
      orderBy: { inscricoes: { _count: 'desc' } },
      take: 5,
      include: {
        categoria: true,
        _count: { select: { inscricoes: true } },
      },
    });
  }
}
