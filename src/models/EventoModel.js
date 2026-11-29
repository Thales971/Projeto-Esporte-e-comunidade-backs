import { prisma } from '../lib/services/prismaClient.js';
import { criarErro } from '../lib/helpers/erros.js';
import { paginate, paginatedResponse, paginacaoCampos } from '../lib/helpers/pagination.js';
import { z } from 'zod';

export const eventoSchema = z.object({
  titulo: z.string().min(3),
  descricao: z.string().min(3),
  dataHora: z.string().datetime('Data inválida'),
  duracaoMin: z.number().int().positive().default(60),
  vagasTotal: z.number().int().positive(),
  preco: z.number().nonnegative().default(0),
  categoriaId: z.number().int().positive(),
  localId: z.number().int().positive(),
  imagemUrl: z.string().optional(),
}).strict();

export const filtrosEventoSchema = z.object({
  categoria: z.coerce.number().int().positive().optional(),
  local: z.coerce.number().int().positive().optional(),
  data: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((valor) => {
      const data = new Date(`${valor}T00:00:00.000Z`);
      return !Number.isNaN(data.getTime()) &&
        data.toISOString().slice(0, 10) === valor;
    }, 'Data inválida')
    .optional(),
  q: z.string().optional(),
  status: z.enum(['ATIVO', 'CANCELADO', 'FINALIZADO']).optional(),
  ...paginacaoCampos,
});

// Adiciona a quantidade de vagas ocupadas na resposta
const formatarEvento = (evento) => ({
  ...evento,
  vagasOcupadas: evento.vagasTotal - evento.vagasDisponiveis,
});

export default class EventoModel {
  constructor({
    id = null,
    titulo,
    descricao,
    dataHora,
    duracaoMin,
    vagasTotal,
    preco,
    categoriaId,
    localId,
    imagemUrl,
    organizadorId,
  } = {}) {
    this.id = id;
    this.titulo = titulo;
    this.descricao = descricao;
    this.dataHora = dataHora ? new Date(dataHora) : undefined;
    this.duracaoMin = duracaoMin;
    this.vagasTotal = vagasTotal;
    this.preco = preco;
    this.categoriaId = categoriaId;
    this.localId = localId;
    this.imagemUrl = imagemUrl;
    this.organizadorId = organizadorId;
  }

  dados() {
    return {
      titulo: this.titulo,
      descricao: this.descricao,
      dataHora: this.dataHora,
      duracaoMin: this.duracaoMin,
      vagasTotal: this.vagasTotal,
      preco: this.preco,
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

  // Verifica se a categoria e o local existem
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
  }

  async criar() {
    this.validarData();
    await this.validarReferencias();

    return prisma.evento.create({
      data: {
        ...this.dados(),
        vagasDisponiveis: this.vagasTotal,
        organizadorId: this.organizadorId,
      },
      include: { categoria: true, local: true },
    });
  }

  // Recebe o evento atual (do banco) para manter as vagas já ocupadas
  async atualizar(eventoAtual) {
    this.validarData();

    const vagasOcupadas = eventoAtual.vagasTotal - eventoAtual.vagasDisponiveis;

    if (this.vagasTotal < vagasOcupadas) {
      throw criarErro(400, 'O total de vagas não pode ser menor que a quantidade já ocupada');
    }

    await this.validarReferencias();

    return prisma.evento.update({
      where: { id: this.id },
      data: {
        ...this.dados(),
        vagasDisponiveis: this.vagasTotal - vagasOcupadas,
      },
      include: { categoria: true, local: true },
    });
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
      throw criarErro(409, 'Não é possível excluir evento com inscrições confirmadas ou participantes presentes');
    }

    return prisma.evento.delete({ where: { id: this.id } });
  }

  static async buscarTodos(filtros = {}) {
    const { categoria, local, data, q, status, page, limit } = filtros;
    const where = {};

    if (categoria) where.categoriaId = categoria;
    if (local) where.localId = local;
    if (status) where.status = status;

    if (data) {
      const inicio = new Date(`${data}T00:00:00.000Z`);
      const fim = new Date(inicio);
      fim.setUTCDate(fim.getUTCDate() + 1);

      where.dataHora = { gte: inicio, lt: fim };
    }

    if (q) {
      where.OR = [
        { titulo: { contains: q, mode: 'insensitive' } },
        { descricao: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [eventos, total] = await Promise.all([
      prisma.evento.findMany({
        where,
        ...paginate(page, limit),
        orderBy: { dataHora: 'asc' },
        include: {
          categoria: true,
          local: true,
          organizador: { select: { id: true, nome: true } },
        },
      }),
      prisma.evento.count({ where }),
    ]);

    return paginatedResponse(eventos.map(formatarEvento), total, page, limit);
  }

  static async buscarPorId(id) {
    const evento = await prisma.evento.findUnique({
      where: { id },
      include: {
        categoria: true,
        local: true,
        organizador: { select: { id: true, nome: true, email: true } },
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
        include: { categoria: true, local: true },
      }),
      prisma.evento.count({ where }),
    ]);

    return paginatedResponse(eventos.map(formatarEvento), total, page, limit);
  }
}
