import { prisma } from '../lib/services/prismaClient.js';
import { criarErro } from '../lib/helpers/erros.js';
import { paginate, paginatedResponse, paginacaoCampos } from '../lib/helpers/pagination.js';
import { inicioDoDia, fimDoDia } from '../lib/helpers/datas.js';
import { z } from 'zod';

export const localSchema = z.object({
  nome: z.string().min(3),
  endereco: z.string().min(3),
  bairro: z.string().max(80).optional(),
  cidade: z.string().min(3),
  cep: z.string().min(5),
  capacidade: z.number().int().positive().optional(),
  tipo: z.string().default('Quadra'),
  comodidades: z.array(z.string().min(2).max(60)).max(20).default([]),
  fotoUrl: z.string().url().optional(),
  precoHora: z.number().nonnegative().optional(),
  ativo: z.boolean().default(true),
});

export const filtrosLocalSchema = z.object({
  ativo: z.enum(['true', 'false']).optional(),
  tipo: z.string().optional(),
  cidade: z.string().optional(),
  bairro: z.string().optional(),
  q: z.string().optional(),
  capacidadeMin: z.coerce.number().int().positive().optional(),
  precoMax: z.coerce.number().nonnegative().optional(),
  // Comodidade exata (ex.: ?comodidade=Vestiário)
  comodidade: z.string().min(2).optional(),
  ordenar: z.enum(['nome', 'preco', 'capacidade', 'recentes']).default('nome'),
  ...paginacaoCampos,
});

const ORDENACOES_LOCAL = {
  nome: [{ nome: 'asc' }],
  preco: [{ precoHora: 'asc' }, { nome: 'asc' }],
  capacidade: [{ capacidade: 'desc' }, { nome: 'asc' }],
  recentes: [{ criadoEm: 'desc' }],
};

export const agendaSchema = z.object({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use o formato AAAA-MM-DD'),
});

export default class LocalModel {
  constructor({
    id = null, nome, endereco, bairro, cidade, cep, capacidade, tipo, comodidades, fotoUrl, precoHora, ativo,
  } = {}) {
    this.id = id;
    this.nome = nome;
    this.endereco = endereco;
    this.bairro = bairro;
    this.cidade = cidade;
    this.cep = cep;
    this.capacidade = capacidade;
    this.tipo = tipo;
    this.comodidades = comodidades;
    this.fotoUrl = fotoUrl;
    this.precoHora = precoHora;
    this.ativo = ativo;
  }

  dados() {
    return {
      nome: this.nome,
      endereco: this.endereco,
      bairro: this.bairro,
      cidade: this.cidade,
      cep: this.cep,
      capacidade: this.capacidade,
      tipo: this.tipo,
      comodidades: this.comodidades,
      fotoUrl: this.fotoUrl,
      precoHora: this.precoHora,
      ativo: this.ativo,
    };
  }

  async criar() {
    return prisma.local.create({ data: this.dados() });
  }

  async atualizar() {
    return prisma.local.update({
      where: { id: this.id },
      data: this.dados(),
    });
  }

  // Se houver eventos vinculados, o banco bloqueia (P2003) e o controller responde 409
  // Reservas canceladas não prendem o local; evento ou reserva ativa continuam bloqueando (409)
  async deletar() {
    return prisma.$transaction([
      prisma.reserva.deleteMany({ where: { localId: this.id, status: 'CANCELADA' } }),
      prisma.local.delete({ where: { id: this.id } }),
    ]);
  }

  static async buscarTodos(filtros = {}) {
    const {
      ativo, tipo, cidade, bairro, q, capacidadeMin, precoMax, comodidade, ordenar = 'nome', page, limit,
    } = filtros;
    const where = {};

    if (ativo !== undefined) {
      where.ativo = ativo === 'true';
    }

    if (tipo) {
      where.tipo = { equals: tipo, mode: 'insensitive' };
    }

    if (capacidadeMin !== undefined) {
      where.capacidade = { gte: capacidadeMin };
    }

    if (precoMax !== undefined) {
      where.precoHora = { lte: precoMax };
    }

    if (comodidade) {
      where.comodidades = { has: comodidade };
    }

    if (cidade) {
      where.cidade = { contains: cidade, mode: 'insensitive' };
    }

    if (bairro) {
      where.bairro = { contains: bairro, mode: 'insensitive' };
    }

    if (q) {
      where.OR = [
        { nome: { contains: q, mode: 'insensitive' } },
        { endereco: { contains: q, mode: 'insensitive' } },
        { bairro: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [locais, total] = await Promise.all([
      prisma.local.findMany({
        where,
        ...paginate(page, limit),
        orderBy: ORDENACOES_LOCAL[ordenar],
      }),
      prisma.local.count({ where }),
    ]);

    return paginatedResponse(locais, total, page, limit);
  }

  static async buscarPorId(id) {
    return prisma.local.findUnique({ where: { id } });
  }

  // Horários já ocupados no local em um dia (o front mostra o resto como "horário livre")
  static async buscarAgenda(id, data) {
    const local = await prisma.local.findUnique({ where: { id } });

    if (!local) {
      throw criarErro(404, 'Local não encontrado');
    }

    const eventos = await prisma.evento.findMany({
      where: {
        localId: id,
        status: { not: 'CANCELADO' },
        dataHora: { gte: inicioDoDia(data), lt: fimDoDia(data) },
      },
      orderBy: { dataHora: 'asc' },
      select: { id: true, titulo: true, dataHora: true, duracaoMin: true, status: true },
    });

    // Reservas ativas que encostam no dia também ocupam a quadra
    const reservas = await prisma.reserva.findMany({
      where: {
        localId: id,
        status: { in: ['PENDENTE', 'CONFIRMADA'] },
        dataHoraInicio: { lt: fimDoDia(data) },
        dataHoraFim: { gt: inicioDoDia(data) },
      },
      orderBy: { dataHoraInicio: 'asc' },
      select: { id: true, dataHoraInicio: true, dataHoraFim: true, status: true },
    });

    const ocupados = [
      ...eventos.map((evento) => ({
        ...evento,
        tipo: 'EVENTO',
        fimEm: new Date(evento.dataHora.getTime() + evento.duracaoMin * 60 * 1000),
      })),
      ...reservas.map((reserva) => ({
        id: reserva.id,
        tipo: 'RESERVA',
        titulo: 'Horário reservado',
        status: reserva.status,
        dataHora: reserva.dataHoraInicio,
        fimEm: reserva.dataHoraFim,
      })),
    ].sort((a, b) => a.dataHora - b.dataHora);

    return { local: { id: local.id, nome: local.nome }, data, ocupados };
  }
}
