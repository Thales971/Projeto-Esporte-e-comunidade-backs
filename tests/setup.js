import { prisma } from '../src/lib/services/prismaClient.js';

// Trava de segurança: só apaga se estiver rodando com o .env.test
// (que define PERMITIR_LIMPAR_BANCO=sim). Assim o banco do deploy nunca é apagado.
export async function limparBanco() {
  if (process.env.NODE_ENV !== 'test' || process.env.PERMITIR_LIMPAR_BANCO !== 'sim') {
    throw new Error('limparBanco() bloqueado: rode os testes com um .env.test próprio (npm test).');
  }

  await prisma.reserva.deleteMany();
  await prisma.notificacao.deleteMany();
  await prisma.avaliacao.deleteMany();
  await prisma.inscricao.deleteMany();
  await prisma.listaEspera.deleteMany();
  await prisma.evento.deleteMany();
  await prisma.categoria.deleteMany();
  await prisma.local.deleteMany();
  await prisma.usuario.deleteMany();
}


export async function criarUsuario(
  organizador = false,
  email = organizador ? 'organizador@teste.com' : 'usuario@teste.com'
) {
  const bcrypt = await import('bcryptjs');
  const hash = await bcrypt.default.hash('senha123', 10);

  return prisma.usuario.create({
    data: {
      nome: organizador ? 'Organizador Teste' : 'Usuário Teste',
      email,
      senha: hash,
      papel: organizador ? 'ORGANIZADOR' : 'PARTICIPANTE',
    },
  });
}



export async function criarOrganizador() {
  const bcrypt = await import('bcryptjs');
  const hash = await bcrypt.default.hash('senha123', 10);

  return prisma.usuario.create({
    data: {
      nome: 'Organizador Teste',
      email: 'organizador@teste.com',
      senha: hash,
      papel: 'ORGANIZADOR',
    },
  });
}


export async function criarCategoria() {
  return prisma.categoria.create({
    data: { nome: 'Futebol', descricao: 'Teste', cor: '#10B981', icone: 'futebol' },
  });
}

export async function criarLocal() {
  return prisma.local.create({
    data: { nome: 'Quadra Teste', endereco: 'Rua Teste, 123', cidade: 'Valinhos', cep: '13270-000', capacidade: 20, tipo: 'Quadra', ativo: true },
  });
}

// Por padrão o evento começa daqui a 7 dias.
// Use { minutosAteInicio: 30 } para testar o check-in (que abre 1h antes do início).
export async function criarEvento(categoria, local, organizador, { minutosAteInicio = 7 * 24 * 60 } = {}) {
  const futuro = new Date(Date.now() + minutosAteInicio * 60 * 1000);
  return prisma.evento.create({
    data: {
      titulo: 'Evento Teste',
      descricao: 'Descricao teste',
      dataHora: futuro,
      duracaoMin: 60,
      vagasTotal: 10,
      vagasDisponiveis: 10,
      preco: 0,
      categoriaId: categoria.id,
      localId: local.id,
      organizadorId: organizador.id,
    },
  });
}