import { prisma } from '../lib/services/prismaClient.js';
import { paginate, paginatedResponse, paginacaoCampos } from '../lib/helpers/pagination.js';
import { z } from 'zod';

export const localSchema = z.object({
  nome: z.string().min(3),
  endereco: z.string().min(3),
  cidade: z.string().min(3),
  cep: z.string().min(5),
  capacidade: z.number().int().positive().optional(),
  tipo: z.string().default('Quadra'),
  ativo: z.boolean().default(true),
});

export const filtrosLocalSchema = z.object({
  ativo: z.enum(['true', 'false']).optional(),
  tipo: z.string().optional(),
  cidade: z.string().optional(),
  q: z.string().optional(),
  ...paginacaoCampos,
});

export default class LocalModel {
  constructor({ id = null, nome, endereco, cidade, cep, capacidade, tipo, ativo } = {}) {
    this.id = id;
    this.nome = nome;
    this.endereco = endereco;
    this.cidade = cidade;
    this.cep = cep;
    this.capacidade = capacidade;
    this.tipo = tipo;
    this.ativo = ativo;
  }

  dados() {
    return {
      nome: this.nome,
      endereco: this.endereco,
      cidade: this.cidade,
      cep: this.cep,
      capacidade: this.capacidade,
      tipo: this.tipo,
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
  async deletar() {
    return prisma.local.delete({ where: { id: this.id } });
  }

  static async buscarTodos(filtros = {}) {
    const { ativo, tipo, cidade, q, page, limit } = filtros;
    const where = {};

    if (ativo !== undefined) {
      where.ativo = ativo === 'true';
    }

    if (tipo) {
      where.tipo = tipo;
    }

    if (cidade) {
      where.cidade = { contains: cidade, mode: 'insensitive' };
    }

    if (q) {
      where.OR = [
        { nome: { contains: q, mode: 'insensitive' } },
        { endereco: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [locais, total] = await Promise.all([
      prisma.local.findMany({
        where,
        ...paginate(page, limit),
        orderBy: { nome: 'asc' },
      }),
      prisma.local.count({ where }),
    ]);

    return paginatedResponse(locais, total, page, limit);
  }

  static async buscarPorId(id) {
    return prisma.local.findUnique({ where: { id } });
  }
}
