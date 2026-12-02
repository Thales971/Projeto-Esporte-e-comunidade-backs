import bcrypt from 'bcryptjs';
import { prisma } from '../lib/services/prismaClient.js';
import { paginate, paginatedResponse, paginacaoCampos } from '../lib/helpers/pagination.js';
import { z } from 'zod';

// E-mail sempre sem espaços e em minúsculas: 'Joao@X.com' e 'joao@x.com' são a mesma conta
const email = z.string().trim().toLowerCase().email('E-mail inválido');

// RNF: senha forte o suficiente (mínimo 8 caracteres, com letra e número)
const senhaForte = z.string()
  .min(8, 'A senha deve ter pelo menos 8 caracteres')
  .max(72, 'A senha deve ter no máximo 72 caracteres')
  .regex(/[A-Za-z]/, 'A senha deve ter pelo menos uma letra')
  .regex(/\d/, 'A senha deve ter pelo menos um número');

// Telefone é salvo só com dígitos (com DDD), assim '(11) 99999-0001' e '11999990001' são o mesmo número
const telefone = z.string().trim()
  .regex(/^[\d\s()+-]{8,20}$/, 'Telefone inválido')
  .transform((valor) => valor.replace(/\D/g, ''))
  .refine((digitos) => digitos.length >= 8, 'Telefone inválido');

export const registerSchema = z.object({
  nome: z.string().trim().min(3, 'Nome deve ter pelo menos 3 caracteres').max(120),
  email,
  senha: senhaForte,
  telefone: telefone.optional(),
}).strict();

// Login com e-mail ou com telefone (um dos dois) e senha
export const loginSchema = z.object({
  email: email.optional(),
  telefone: telefone.optional(),
  senha: z.string().min(1, 'Informe a senha'),
}).refine((dados) => dados.email || dados.telefone, { message: 'Informe o e-mail ou o telefone' });

// Campos do perfil que o próprio usuário pode editar (telas de perfil do Figma)
const camposPerfil = {
  nome: z.string().trim().min(3).max(120).optional(),
  telefone: telefone.optional(),
  fotoUrl: z.string().url().optional(),
  bio: z.string().max(500).optional(),
  bairro: z.string().max(80).optional(),
  posicao: z.string().max(40).optional(),
  vinculo: z.enum(['MENSALISTA', 'AVULSO']).optional(),
};

export const perfilSchema = z.object(camposPerfil).strict();

export const senhaSchema = z.object({
  senhaAtual: z.string().min(1, 'Informe a senha atual'),
  novaSenha: senhaForte,
}).strict();

export const usuarioSchema = z.object({
  ...camposPerfil,
  email: email.optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Informe pelo menos um campo para atualizar' }
);

export const filtrosUsuarioSchema = z.object({
  papel: z.enum(['ORGANIZADOR', 'PARTICIPANTE']).optional(),
  vinculo: z.enum(['MENSALISTA', 'AVULSO']).optional(),
  bairro: z.string().optional(),
  posicao: z.string().optional(),
  q: z.string().optional(),
  ordenar: z.enum(['nome', 'recentes']).default('nome'),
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
  bio: true,
  bairro: true,
  posicao: true,
  vinculo: true,
  criadoEm: true,
};

// Campos que todos podem ver no perfil público (sem e-mail nem telefone)
const camposPerfilPublico = {
  id: true,
  nome: true,
  papel: true,
  fotoUrl: true,
  bio: true,
  bairro: true,
  posicao: true,
  vinculo: true,
  criadoEm: true,
};

const CAMPOS_EDITAVEIS = ['nome', 'email', 'telefone', 'fotoUrl', 'bio', 'bairro', 'posicao', 'vinculo'];

const gerarHash = (senha) =>
  bcrypt.hash(senha, Number(process.env.BCRYPT_SALT_ROUNDS) || 10);

export default class UsuarioModel {
  constructor({ id = null, nome, email, senha, telefone, fotoUrl, bio, bairro, posicao, vinculo } = {}) {
    this.id = id;
    this.nome = nome;
    this.email = email;
    this.senha = senha;
    this.telefone = telefone;
    this.fotoUrl = fotoUrl;
    this.bio = bio;
    this.bairro = bairro;
    this.posicao = posicao;
    this.vinculo = vinculo;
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

  // Atualiza só os campos enviados (papel e senha nunca mudam por aqui)
  async atualizar() {
    const data = {};

    for (const campo of CAMPOS_EDITAVEIS) {
      if (this[campo] !== undefined) {
        data[campo] = this[campo];
      }
    }

    return prisma.usuario.update({
      where: { id: this.id },
      data,
      select: camposPublicos,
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
    const { papel, vinculo, bairro, posicao, q, ordenar = 'nome', page, limit } = filtros;
    const where = {};

    if (papel) {
      where.papel = papel;
    }

    if (vinculo) {
      where.vinculo = vinculo;
    }

    if (bairro) {
      where.bairro = { contains: bairro, mode: 'insensitive' };
    }

    if (posicao) {
      where.posicao = { contains: posicao, mode: 'insensitive' };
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
        orderBy: ordenar === 'recentes' ? { criadoEm: 'desc' } : { nome: 'asc' },
        select: camposPublicos,
      }),
      prisma.usuario.count({ where }),
    ]);

    return paginatedResponse(usuarios, total, page, limit);
  }

  static async buscarPorId(id) {
    return prisma.usuario.findUnique({ where: { id }, select: camposPublicos });
  }

  // Perfil público (telas "Perfil do Atleta" e "Perfil do Organizador")
  static async buscarPerfil(id) {
    const usuario = await prisma.usuario.findUnique({ where: { id }, select: camposPerfilPublico });

    if (!usuario) {
      return null;
    }

    if (usuario.papel === 'ORGANIZADOR') {
      const [eventosOrganizados, avaliacoes, proximosEventos, ultimasAvaliacoes] = await Promise.all([
        prisma.evento.count({ where: { organizadorId: id, status: { not: 'CANCELADO' } } }),
        prisma.avaliacao.aggregate({ where: { evento: { organizadorId: id } }, _avg: { nota: true }, _count: true }),
        prisma.evento.findMany({
          where: { organizadorId: id, status: 'ATIVO', dataHora: { gt: new Date() } },
          orderBy: { dataHora: 'asc' },
          take: 5,
          include: { categoria: true, local: true },
        }),
        prisma.avaliacao.findMany({
          where: { evento: { organizadorId: id } },
          orderBy: { criadoEm: 'desc' },
          take: 5,
          include: {
            usuario: { select: { id: true, nome: true, fotoUrl: true } },
            evento: { select: { id: true, titulo: true } },
          },
        }),
      ]);

      return {
        ...usuario,
        estatisticas: {
          eventosOrganizados,
          mediaAvaliacao: Number((avaliacoes._avg.nota ?? 0).toFixed(2)),
          totalAvaliacoes: avaliacoes._count,
        },
        proximosEventos,
        ultimasAvaliacoes,
      };
    }

    const [partidasJogadas, avaliacoesFeitas, historico] = await Promise.all([
      prisma.inscricao.count({ where: { usuarioId: id, status: 'PRESENTE' } }),
      prisma.avaliacao.count({ where: { usuarioId: id } }),
      prisma.inscricao.findMany({
        where: { usuarioId: id, status: 'PRESENTE' },
        orderBy: { checkinEm: 'desc' },
        take: 5,
        include: { evento: { include: { categoria: true, local: true } } },
      }),
    ]);

    return {
      ...usuario,
      estatisticas: { partidasJogadas, avaliacoesFeitas },
      historico,
    };
  }

  // Usado só no login e na troca de senha (retorna o hash para comparar)
  static async buscarComSenha({ id, email, telefone }) {
    const where = id ? { id } : email ? { email } : { telefone };
    return prisma.usuario.findUnique({ where });
  }

  static async compararSenha(senha, hash) {
    return bcrypt.compare(senha, hash);
  }
}
