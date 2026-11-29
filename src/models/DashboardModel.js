import { prisma } from '../lib/services/prismaClient.js';

// Painel do organizador: números calculados só com os eventos DELE
export default class DashboardModel {
  static async estatisticas(organizadorId) {
    const meusEventos = { evento: { organizadorId } };

    const [
      eventosPorStatus,
      inscricoesPorStatus,
      naListaEspera,
      vagas,
      avaliacoes,
      eventosPorCategoria,
    ] = await Promise.all([
      prisma.evento.groupBy({ by: ['status'], where: { organizadorId }, _count: true }),
      prisma.inscricao.groupBy({ by: ['status'], where: meusEventos, _count: true }),
      prisma.listaEspera.count({ where: meusEventos }),
      prisma.evento.aggregate({
        where: { organizadorId, status: 'ATIVO', dataHora: { gt: new Date() } },
        _sum: { vagasDisponiveis: true },
      }),
      prisma.avaliacao.aggregate({ where: meusEventos, _avg: { nota: true }, _count: true }),
      prisma.evento.groupBy({ by: ['categoriaId'], where: { organizadorId }, _count: true }),
    ]);

    const contarEventos = (status) => eventosPorStatus.find((item) => item.status === status)?._count ?? 0;
    const contarInscricoes = (status) => inscricoesPorStatus.find((item) => item.status === status)?._count ?? 0;

    return {
      totalEventos: eventosPorStatus.reduce((total, item) => total + item._count, 0),
      eventosAtivos: contarEventos('ATIVO'),
      eventosFinalizados: contarEventos('FINALIZADO'),
      eventosCancelados: contarEventos('CANCELADO'),
      inscritosConfirmados: contarInscricoes('CONFIRMADO') + contarInscricoes('PRESENTE'),
      checkinsRealizados: contarInscricoes('PRESENTE'),
      cancelamentos: contarInscricoes('CANCELADO'),
      naListaEspera,
      vagasAbertas: vagas._sum.vagasDisponiveis ?? 0,
      mediaAvaliacao: Number((avaliacoes._avg.nota ?? 0).toFixed(2)),
      totalAvaliacoes: avaliacoes._count,
      eventosPorCategoria,
    };
  }

  // Os 5 eventos do organizador com mais inscrições
  static async eventosPopulares(organizadorId) {
    return prisma.evento.findMany({
      where: { organizadorId },
      orderBy: { inscricoes: { _count: 'desc' } },
      take: 5,
      include: {
        categoria: true,
        _count: { select: { inscricoes: true, listaEspera: true } },
      },
    });
  }
}
