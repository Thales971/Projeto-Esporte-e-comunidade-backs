import bcrypt from 'bcryptjs';
import { prisma } from '../lib/services/prismaClient.js';
import { paginate, paginatedResponse, paginacaoCampos } from '../lib/helpers/pagination.js';
import { z } from 'zod';

export const registerSchema = z.object({
  nome: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
  telefone: z.string().optional(),
}).strict();

export const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string(),
});

export const perfilSchema = z.object({
  nome: z.string().min(3).optional(),
  telefone: z.string().optional(),
}).strict();

export const senhaSchema = z.object({
  senhaAtual: z.string().min(1, 'Informe a senha atual'),
  novaSenha: z.string().min(6, 'A nova senha deve ter pelo menos 6 caracteres'),
}).strict();

export const usuarioSchema = z.object({
  nome: z.string().min(3).optional(),
  email: z.string().email().optional(),
  telefone: z.string().optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Informe pelo menos um campo para atualizar' }
);

export const filtrosUsuarioSchema = z.object({
  papel: z.enum(['ORGANIZADOR', 'PARTICIPANTE']).optional(),
  q: z.string().optional(),
  ...paginacaoCampos,
}).strict();

// Campos que podem sair na resposta (nunca a senha)
export const camposPublicos = {
  id: true,
  nome: true,
  email: true,
  papel: true,
  telefone: true,
  fotoUrl: true,
  criadoEm: true,
};

const gerarHash = (senha) =>
  bcrypt.hash(senha, Number(process.env.BCRYPT_SALT_ROUNDS) || 10);

export default class UsuarioModel {
  constructor({ id = null, nome, email, senha, telefone } = {}) {
    this.id = id;
    this.nome = nome;
    this.email = email;
    this.senha = senha;
    this.telefone = telefone;
  }

  // Cadastro público: sempre entra como PARTICIPANTE e a senha é salva com hash
  async criar() {
    return prisma.usuario.create({
      data: {
        nome: this.nome,
        email: this.email,
        senha: await gerarHash(this.senha),
        telefone: this.telefone,
        papel: 'PARTICIPANTE',
      },
      select: { id: true, nome: true, email: true, papel: true, criadoEm: true },
    });
  }

  // Atualiza só os campos enviados (nome, email, telefone)
  async atualizar() {
    const data = {};

    if (this.nome !== undefined) data.nome = this.nome;
    if (this.email !== undefined) data.email = this.email;
    if (this.telefone !== undefined) data.telefone = this.telefone;

    return prisma.usuario.update({
      where: { id: this.id },
      data,
      select: { id: true, nome: true, email: true, papel: true, telefone: true },
    });
  }

  async alterarSenha(novaSenha) {
    return prisma.usuario.update({
      where: { id: this.id },
      data: { senha: await gerarHash(novaSenha) },
    });
  }

  // Se o usuário tiver eventos ou inscrições, o banco bloqueia (P2003) e o controller responde 409
  async deletar() {
    return prisma.usuario.delete({ where: { id: this.id } });
  }

  static async buscarTodos(filtros = {}) {
    const { papel, q, page, limit } = filtros;
    const where = {};

    if (papel) {
      where.papel = papel;
    }

    if (q) {
      where.OR = [
        { nome: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [usuarios, total] = await Promise.all([
      prisma.usuario.findMany({
        where,
        ...paginate(page, limit),
        orderBy: { nome: 'asc' },
        select: camposPublicos,
      }),
      prisma.usuario.count({ where }),
    ]);

    return paginatedResponse(usuarios, total, page, limit);
  }

  static async buscarPorId(id) {
    return prisma.usuario.findUnique({ where: { id }, select: camposPublicos });
  }

  // Usado só no login e na troca de senha (retorna o hash para comparar)
  static async buscarComSenha({ id, email }) {
    return prisma.usuario.findUnique({ where: id ? { id } : { email } });
  }

  static async compararSenha(senha, hash) {
    return bcrypt.compare(senha, hash);
  }
}
