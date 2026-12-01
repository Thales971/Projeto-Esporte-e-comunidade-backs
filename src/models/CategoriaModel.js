import { prisma } from '../lib/services/prismaClient.js';
import { paginate, paginatedResponse, paginacaoCampos } from '../lib/helpers/pagination.js';
import { z } from 'zod';

export const categoriaSchema = z.object({
  nome: z.string().min(3),
  descricao: z.string().optional(),
  cor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Use uma cor hexadecimal, ex.: #3B82F6').default('#3B82F6'),
  icone: z.string().default('sport'),
  imagemUrl: z.string().url().optional(),
  ativo: z.boolean().default(true),
});

export const filtrosCategoriaSchema = z.object({
  ativo: z.enum(['true', 'false']).optional(),
  q: z.string().optional(),
  ...paginacaoCampos,
});

export default class CategoriaModel {
  constructor({ id = null, nome, descricao, cor, icone, ativo } = {}) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.cor = cor;
    this.icone = icone;
    this.ativo = ativo;
  }

  dados() {
    return {
      nome: this.nome,
      descricao: this.descricao,
      cor: this.cor,
      icone: this.icone,
      ativo: this.ativo,
    };
  }

  async criar() {
    return prisma.categoria.create({ data: this.dados() });
  }

  async atualizar() {
    return prisma.categoria.update({
      where: { id: this.id },
      data: this.dados(),
    });
  }

  // Se houver eventos vinculados, o banco bloqueia (P2003) e o controller responde 409
  async deletar() {
    return prisma.categoria.delete({ where: { id: this.id } });
  }

  static async buscarTodos(filtros = {}) {
    const { ativo, q, page, limit } = filtros;
    const where = {};

    if (ativo !== undefined) {
      where.ativo = ativo === 'true';
    }

    if (q) {
      where.nome = { contains: q, mode: 'insensitive' };
    }

    const [categorias, total] = await Promise.all([
      prisma.categoria.findMany({
        where,
        ...paginate(page, limit),
        orderBy: { nome: 'asc' },
      }),
      prisma.categoria.count({ where }),
    ]);

    return paginatedResponse(categorias, total, page, limit);
  }

  static async buscarPorId(id) {
    return prisma.categoria.findUnique({ where: { id } });
  }
}
