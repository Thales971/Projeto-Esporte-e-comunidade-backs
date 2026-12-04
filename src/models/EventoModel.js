import { prisma } from '../lib/services/prismaClient.js';
import { criarErro } from '../lib/helpers/erros.js';
import { paginate, paginatedResponse, paginacaoCampos } from '../lib/helpers/pagination.js';
import { inicioDoDia, fimDoDia, formatarHora } from '../lib/helpers/datas.js';
import NotificacaoModel from './NotificacaoModel.js';
import { z } from 'zod';

// Nenhum evento pode durar mais de 24h (também garantido por CHECK no banco)
const DURACAO_MAXIMA_MIN = 1440;

const dataValida = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use o formato AAAA-MM-DD')
  .refine((valor) => {
    const data = new Date(`${valor}T00:00:00.000Z`);
    return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === valor;
  }, 'Data inválida');

export const eventoSchema = z.object({
  titulo: z.string().trim().min(3).max(120),
  descricao: z.string().trim().min(3).max(2000),
  regras: z.string().trim().max(2000).optional(),
  dataHora: z.string().datetime({ offset: true, message: 'Data inválida' }),
  duracaoMin: z.number().int().positive().max(DURACAO_MAXIMA_MIN).default(60),
  vagasTotal: z.number().int().positive().max(500),
  preco: z.number().nonnegative().default(0),
  genero: z.enum(['MISTO', 'FEMININO', 'MASCULINO']).default('MISTO'),
  nivel: z.enum(['LIVRE', 'INICIANTE', 'INTERMEDIARIO', 'AVANCADO']).default('LIVRE'),
  categoriaId: z.number().int().positive(),
  localId: z.number().int().positive(),
  imagemUrl: z.string().optional(),
}).strict();

export const cancelamentoSchema = z.object({
  motivo: z.string().max(200).optional(),
}).strict();

export const filtrosEventoSchema = z.object({
  q: z.string().optional(),
  categoria: z.coerce.number().int().positive().optional(),
  // Várias modalidades de uma vez: ?categorias=1,3,5
  categorias: z.string().regex(/^\d+(,\d+)*$/, 'Use IDs separados por vírgula (ex.: 1,3)').optional(),
  cidade: z.string().optional(),
  local: z.coerce.number().int().positive().optional(),
  organizador: z.coerce.number().int().positive().optional(),
  bairro: z.string().optional(),
  data: dataValida.optional(),
  vagas: z.enum(['com_vagas', 'lotados']).optional(),
  nivel: z.enum(['LIVRE', 'INICIANTE', 'INTERMEDIARIO', 'AVANCADO']).optional(),
  genero: z.enum(['MISTO', 'FEMININO', 'MASCULINO']).optional(),
  status: z.enum(['ATIVO', 'CANCELADO', 'FINALIZADO']).optional(),
  periodo: z.enum(['futuros', 'passados', 'hoje', 'semana']).optional(),
  dataInicio: dataValida.optional(),
  dataFim: dataValida.optional(),
  precoMin: z.coerce.number().nonnegative().optional(),
  precoMax: z.coerce.number().nonnegative().optional(),
  vagasMin: z.coerce.number().int().positive().optional(),
  gratuito: z.enum(['true', 'false']).optional(),
  ordenar: z.enum(['data', 'recentes', 'vagas', 'preco', 'preco_desc', 'populares', 'titulo']).default('data'),
  ...paginacaoCampos,
}).refine(
  (filtros) => !filtros.dataInicio || !filtros.dataFim || filtros.dataInicio <= filtros.dataFim,
  { message: 'dataInicio deve ser anterior ou igual a dataFim', path: ['dataFim'] }
).refine(
  (filtros) => filtros.precoMin === undefined || filtros.precoMax === undefined || filtros.precoMin <= filtros.precoMax,
  { message: 'precoMin deve ser menor ou igual a precoMax', path: ['precoMax'] }
);

// Ordenações aceitas em ?ordenar= (o id desempata para a paginação ficar estável)
const ORDENACOES = {
  data: [{ dataHora: 'asc' }, { id: 'asc' }],
  recentes: [{ criadoEm: 'desc' }, { id: 'desc' }],
  vagas: [{ vagasDisponiveis: 'desc' }, { dataHora: 'asc' }],
  preco: [{ preco: 'asc' }, { dataHora: 'asc' }],
  preco_desc: [{ preco: 'desc' }, { dataHora: 'asc' }],
  populares: [{ inscricoes: { _count: 'desc' } }, { dataHora: 'asc' }],
  titulo: [{ titulo: 'asc' }, { id: 'asc' }],
};

const calcularFim = (dataHora, duracaoMin) =>
  new Date(new Date(dataHora).getTime() + duracaoMin * 60 * 1000);

// Acrescenta na resposta os dados que as telas usam (vagas ocupadas, fim, fila)
const formatarEvento = ({ _count, ...evento }) => ({
  ...evento,
  fimEm: calcularFim(evento.dataHora, evento.duracaoMin),
  vagasOcupadas: evento.vagasTotal - evento.vagasDisponiveis,
  lotado: evento.vagasDisponiveis === 0,
  naListaEspera: _count?.listaEspera ?? 0,
});

const includeListagem = {
  categoria: true,
  local: true,
  organizador: { select: { id: true, nome: true, fotoUrl: true } },
  _count: { select: { listaEspera: true } },
};

// Trava a linha do local até o fim da transação (mesma trava de ReservaModel.criar).
// Assim um evento e uma reserva no mesmo horário nunca passam juntos na validação.
const travarLocal = (tx, localId) =>
  tx.$queryRaw`SELECT id FROM "locais" WHERE id = ${localId} FOR UPDATE`;

export default class EventoModel {
  constructor({
    id = null,
    titulo,
    descricao,
    regras,
    dataHora,
    duracaoMin,
    vagasTotal,
    preco,
    genero,
    nivel,
    categoriaId,
    localId,
    imagemUrl,
    organizadorId,
  } = {}) {
    this.id = id;
    this.titulo = titulo;
    this.descricao = descricao;
    this.regras = regras;
    this.dataHora = dataHora ? new Date(dataHora) : undefined;
    this.duracaoMin = duracaoMin;
    this.vagasTotal = vagasTotal;
    this.preco = preco;
    this.genero = genero;
    this.nivel = nivel;
    this.categoriaId = categoriaId;
    this.localId = localId;
    this.imagemUrl = imagemUrl;
    this.organizadorId = organizadorId;
  }

  dados() {
    return {
      titulo: this.titulo,
      descricao: this.descricao,
      regras: this.regras,
      dataHora: this.dataHora,
      duracaoMin: this.duracaoMin,
      vagasTotal: this.vagasTotal,
      preco: this.preco,
      genero: this.genero,
      nivel: this.nivel,
      categoriaId: this.categoriaId,
      localId: this.localId,
      imagemUrl: this.imagemUrl,
    };
  }

  // RN: eventos não podem ser criados ou atualizados com data no passado
  validarData() {
    if (this.dataHora <= new Date()) {
      throw criarErro(400, 'Data do evento deve ser futura');
    }
  }

  // Verifica se a categoria (modalidade) e o local existem e estão ativos
  async validarReferencias() {
    const [categoria, local] = await Promise.all([
      prisma.categoria.findUnique({ where: { id: this.categoriaId } }),
      prisma.local.findUnique({ where: { id: this.localId } }),
    ]);

    if (!categoria) {
      throw criarErro(404, 'Categoria não encontrada');
    }

    if (!local) {
      throw criarErro(404, 'Local não encontrado');
    }

    if (!categoria.ativo) {
      throw criarErro(400, 'Esta categoria está inativa');
    }

    if (!local.ativo) {
      throw criarErro(400, 'Este local está inativo');
    }

    // RN: o evento não pode ter mais vagas do que o local comporta
    if (local.capacidade && this.vagasTotal > local.capacidade) {
      throw criarErro(400, `Este local comporta no máximo ${local.capacidade} pessoas`);
    }
  }

  // RN: o mesmo local não pode ter dois eventos ao mesmo tempo (reserva da quadra)
  async validarConflitoHorario(db = prisma) {
    const inicio = this.dataHora;
    const fim = calcularFim(inicio, this.duracaoMin);

    // Busca só os eventos que começam numa janela em que poderiam se sobrepor
    const candidatos = await db.evento.findMany({
      where: {
        localId: this.localId,
        status: { not: 'CANCELADO' },
        id: this.id ? { not: this.id } : undefined,
        dataHora: {
          lt: fim,
          gt: new Date(inicio.getTime() - DURACAO_MAXIMA_MIN * 60 * 1000),
        },
      },
      select: { titulo: true, dataHora: true, duracaoMin: true },
    });

    const conflito = candidatos.find(
      (evento) => calcularFim(evento.dataHora, evento.duracaoMin) > inicio
    );

    if (conflito) {
      const fimConflito = calcularFim(conflito.dataHora, conflito.duracaoMin);

      throw criarErro(
        409,
        `Este local já está reservado para "${conflito.titulo}" das ${formatarHora(conflito.dataHora)} às ${formatarHora(fimConflito)}`
      );
    }

    // A quadra também pode estar reservada por alguém (tela Espaços & Quadras)
    const reserva = await db.reserva.findFirst({
      where: {
        localId: this.localId,
        status: { in: ['PENDENTE', 'CONFIRMADA'] },
        dataHoraInicio: { lt: fim },
        dataHoraFim: { gt: inicio },
      },
      select: { dataHoraInicio: true, dataHoraFim: true },
    });

    if (reserva) {
      throw criarErro(
        409,
        `Este local já tem uma reserva das ${formatarHora(reserva.dataHoraInicio)} às ${formatarHora(reserva.dataHoraFim)}`
      );
    }
  }

  async criar() {
    this.validarData();
    await this.validarReferencias();

    // Conferir o horário e gravar na mesma transação, com o local travado
    const evento = await prisma.$transaction(async (tx) => {
      await travarLocal(tx, this.localId);
      await this.validarConflitoHorario(tx);

      return tx.evento.create({
        data: {
          ...this.dados(),
          vagasDisponiveis: this.vagasTotal,
          organizadorId: this.organizadorId,
        },
        include: includeListagem,
      });
    });

    return formatarEvento(evento);
  }

  // Recebe o evento atual (do banco) para manter as vagas já ocupadas
  async atualizar(eventoAtual) {
    if (eventoAtual.status !== 'ATIVO') {
      throw criarErro(400, 'Eventos cancelados ou finalizados não podem ser editados');
    }

    this.validarData();

    const vagasOcupadas = eventoAtual.vagasTotal - eventoAtual.vagasDisponiveis;

    if (this.vagasTotal < vagasOcupadas) {
      throw criarErro(400, 'O total de vagas não pode ser menor que a quantidade já ocupada');
    }

    await this.validarReferencias();

    // Conferir o horário e gravar na mesma transação, com o local travado
    const evento = await prisma.$transaction(async (tx) => {
      await travarLocal(tx, this.localId);
      await this.validarConflitoHorario(tx);

      return tx.evento.update({
        where: { id: this.id },
        data: {
          ...this.dados(),
          vagasDisponiveis: this.vagasTotal - vagasOcupadas,
        },
        include: includeListagem,
      });
    });

    return formatarEvento(evento);
  }

  // RN: não é possível excluir evento com inscrições confirmadas ou presentes
  async deletar() {
    const inscricoes = await prisma.inscricao.count({
      where: {
        eventoId: this.id,
        status: { in: ['CONFIRMADO', 'PRESENTE'] },
      },
    });

    if (inscricoes > 0) {
      throw criarErro(409, 'Não é possível excluir evento com inscrições confirmadas ou participantes presentes. Cancele o evento.');
    }

    return prisma.evento.delete({ where: { id: this.id } });
  }

  // Fluxo de negócio: cancelar evento. Cancela as inscrições, esvazia a fila
  // e avisa todos os envolvidos. Somente o organizador dono do evento.
  static async cancelar(id, organizadorId, motivo) {
    return prisma.$transaction(async (tx) => {
      // Trava o evento: ninguém consegue se inscrever enquanto ele está sendo cancelado
      await tx.$queryRaw`SELECT id FROM "eventos" WHERE id = ${id} FOR UPDATE`;

      const evento = await tx.evento.findUnique({ where: { id } });

      if (!evento) {
        throw criarErro(404, 'Evento não encontrado');
      }

      if (evento.organizadorId !== organizadorId) {
        throw criarErro(403, 'Apenas o organizador pode cancelar este evento');
      }

      if (evento.status !== 'ATIVO') {
        throw criarErro(400, 'Somente eventos ativos podem ser cancelados');
      }

      const [inscritos, fila] = await Promise.all([
        tx.inscricao.findMany({
          where: { eventoId: id, status: 'CONFIRMADO' },
          select: { usuarioId: true },
        }),
        tx.listaEspera.findMany({
          where: { eventoId: id },
          select: { usuarioId: true },
        }),
      ]);

      await tx.inscricao.updateMany({
        where: { eventoId: id, status: 'CONFIRMADO' },
        data: { status: 'CANCELADO', canceladaEm: new Date(), canceladaPorId: organizadorId },
      });

      await tx.listaEspera.deleteMany({ where: { eventoId: id } });

      const cancelado = await tx.evento.update({
        where: { id },
        data: {
          status: 'CANCELADO',
          canceladoEm: new Date(),
          motivoCancelamento: motivo,
          vagasDisponiveis: evento.vagasTotal,
        },
      });

      const avisados = [...inscritos, ...fila].map((item) => item.usuarioId);

      await NotificacaoModel.criarVarias(tx, avisados, {
        eventoId: id,
        tipo: 'EVENTO_CANCELADO',
        titulo: 'Evento cancelado',
        mensagem: motivo
          ? `"${evento.titulo}" foi cancelado pelo organizador. Motivo: ${motivo}`
          : `"${evento.titulo}" foi cancelado pelo organizador.`,
      });

      return { evento: cancelado, inscricoesCanceladas: inscritos.length, removidosDaFila: fila.length };
    });
  }

  // Encerra um evento que já começou. Somente o organizador dono do evento.
  static async finalizar(id, organizadorId) {
    const evento = await prisma.evento.findUnique({ where: { id } });

    if (!evento) {
      throw criarErro(404, 'Evento não encontrado');
    }

    if (evento.organizadorId !== organizadorId) {
      throw criarErro(403, 'Apenas o organizador pode finalizar este evento');
    }

    if (evento.status !== 'ATIVO') {
      throw criarErro(400, 'Somente eventos ativos podem ser finalizados');
    }

    if (evento.dataHora > new Date()) {
      throw criarErro(400, 'O evento ainda não começou');
    }

    const [finalizado] = await prisma.$transaction([
      prisma.evento.update({ where: { id }, data: { status: 'FINALIZADO' } }),
      prisma.listaEspera.deleteMany({ where: { eventoId: id } }),
    ]);

    return finalizado;
  }

  static async buscarTodos(filtros = {}) {
    const {
      q, categoria, categorias, cidade, local, organizador, bairro, data, vagas, nivel, genero, status,
      periodo, dataInicio, dataFim, precoMin, precoMax, vagasMin, gratuito, ordenar = 'data', page, limit,
    } = filtros;
    const where = {};
    const condicoes = [];

    if (categoria) where.categoriaId = categoria;
    if (categorias) where.categoriaId = { in: categorias.split(',').map(Number) };
    if (local) where.localId = local;
    if (organizador) where.organizadorId = organizador;
    if (status) where.status = status;
    if (nivel) where.nivel = nivel;
    if (genero) where.genero = genero;

    if (bairro || cidade) {
      where.local = {
        ...(bairro && { bairro: { contains: bairro, mode: 'insensitive' } }),
        ...(cidade && { cidade: { contains: cidade, mode: 'insensitive' } }),
      };
    }

    // Filtros de data podem ser combinados (cada um vira uma condição do AND)
    if (data) condicoes.push({ dataHora: { gte: inicioDoDia(data), lt: fimDoDia(data) } });
    if (dataInicio) condicoes.push({ dataHora: { gte: inicioDoDia(dataInicio) } });
    if (dataFim) condicoes.push({ dataHora: { lt: fimDoDia(dataFim) } });
    if (periodo === 'futuros') condicoes.push({ dataHora: { gt: new Date() } });
    if (periodo === 'passados') condicoes.push({ dataHora: { lte: new Date() } });
    if (periodo === 'hoje') {
      const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
      condicoes.push({ dataHora: { gte: inicioDoDia(hoje), lt: fimDoDia(hoje) } });
    }
    if (periodo === 'semana') {
      const agora = new Date();
      condicoes.push({ dataHora: { gte: agora, lt: new Date(agora.getTime() + 7 * 24 * 60 * 60 * 1000) } });
    }

    if (vagas === 'com_vagas') where.vagasDisponiveis = { gt: 0 };
    if (vagas === 'lotados') where.vagasDisponiveis = 0;
    if (vagasMin !== undefined) where.vagasDisponiveis = { gte: vagasMin };

    if (gratuito === 'true') condicoes.push({ preco: 0 });
    if (gratuito === 'false') condicoes.push({ preco: { gt: 0 } });
    if (precoMin !== undefined) condicoes.push({ preco: { gte: precoMin } });
    if (precoMax !== undefined) condicoes.push({ preco: { lte: precoMax } });

    // Busca por título, descrição, organizador ou local (campo de busca do Figma)
    if (q) {
      where.OR = [
        { titulo: { contains: q, mode: 'insensitive' } },
        { descricao: { contains: q, mode: 'insensitive' } },
        { organizador: { nome: { contains: q, mode: 'insensitive' } } },
        { local: { nome: { contains: q, mode: 'insensitive' } } },
      ];
    }

    if (condicoes.length > 0) {
      where.AND = condicoes;
    }

    const [eventos, total] = await Promise.all([
      prisma.evento.findMany({
        where,
        ...paginate(page, limit),
        orderBy: ORDENACOES[ordenar],
        include: includeListagem,
      }),
      prisma.evento.count({ where }),
    ]);

    return paginatedResponse(eventos.map(formatarEvento), total, page, limit);
  }

  static async buscarPorId(id) {
    const evento = await prisma.evento.findUnique({
      where: { id },
      include: {
        ...includeListagem,
        // Rota pública: sem e-mail do organizador (dado pessoal); o contato é pelo perfil dele
        organizador: { select: { id: true, nome: true, fotoUrl: true } },
      },
    });

    return evento ? formatarEvento(evento) : null;
  }

  static async buscarPorOrganizador(organizadorId, { page, limit }) {
    const where = { organizadorId };

    const [eventos, total] = await Promise.all([
      prisma.evento.findMany({
        where,
        ...paginate(page, limit),
        orderBy: { dataHora: 'desc' },
        include: includeListagem,
      }),
      prisma.evento.count({ where }),
    ]);

    return paginatedResponse(eventos.map(formatarEvento), total, page, limit);
  }

  // Contadores do topo da tela "Explorar" (atividades hoje / vagas abertas)
  static async resumo() {
    const agora = new Date();
    const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(agora);

    const [atividadesHoje, vagas] = await Promise.all([
      prisma.evento.count({
        where: { status: 'ATIVO', dataHora: { gte: inicioDoDia(hoje), lt: fimDoDia(hoje) } },
      }),
      prisma.evento.aggregate({
        where: { status: 'ATIVO', dataHora: { gt: agora } },
        _sum: { vagasDisponiveis: true },
      }),
    ]);

    return {
      atividadesHoje,
      vagasAbertas: vagas._sum.vagasDisponiveis ?? 0,
    };
  }
}
