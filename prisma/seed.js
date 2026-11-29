import { prisma } from '../src/lib/services/prismaClient.js';
import bcrypt from 'bcryptjs';

// Busca o registro pelo "where"; se não existir, cria.
// Assim o seed pode ser executado várias vezes sem duplicar dados nem apagar nada.
async function garantir(tabela, where, data) {
  const existente = await prisma[tabela].findFirst({ where });

  return existente ?? prisma[tabela].create({ data });
}

function diasAPartirDeHoje(dias, hora = 9) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  data.setHours(hora, 0, 0, 0);
  return data;
}

async function main() {
  const salt = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

  // Categorias
  const categoriaFutebol = await garantir('categoria', { nome: 'Futebol' }, {
    nome: 'Futebol', descricao: 'Partidas de futebol society e campo', cor: '#10B981', icone: 'futebol',
  });
  const categoriaVolei = await garantir('categoria', { nome: 'Vôlei' }, {
    nome: 'Vôlei', descricao: 'Vôlei de quadra e de praia', cor: '#3B82F6', icone: 'voleibol',
  });
  await garantir('categoria', { nome: 'Corrida' }, {
    nome: 'Corrida', descricao: 'Corrida de rua e treinamentos', cor: '#F59E0B', icone: 'corrida',
  });

  // Locais
  const localQuadraA = await garantir('local', { nome: 'Quadra A' }, {
    nome: 'Quadra A', endereco: 'Rua das Flores, 123', cidade: 'Valinhos', cep: '13270-000', capacidade: 20, tipo: 'Quadra', ativo: true,
  });
  await garantir('local', { nome: 'Campo B' }, {
    nome: 'Campo B', endereco: 'Av. Esportiva, 456', cidade: 'Valinhos', cep: '13270-000', capacidade: 30, tipo: 'Campo', ativo: true,
  });

  // Usuários de demonstração (dados fictícios)
  const senhaHash = await bcrypt.hash('senha123', salt);

  const organizador = await prisma.usuario.upsert({
    where: { email: 'organizador@esporte.com' },
    update: {},
    create: { nome: 'Organizador Eventos', email: 'organizador@esporte.com', senha: senhaHash, papel: 'ORGANIZADOR', telefone: '11988888888' },
  });
  await prisma.usuario.upsert({
    where: { email: 'joao@esporte.com' },
    update: {},
    create: { nome: 'João Silva', email: 'joao@esporte.com', senha: senhaHash, papel: 'PARTICIPANTE', telefone: '11977777777' },
  });

  // Eventos
  await garantir('evento', { titulo: 'Torneio de Futebol Society' }, {
    titulo: 'Torneio de Futebol Society',
    descricao: 'Torneio amistoso de futebol society para a comunidade',
    dataHora: diasAPartirDeHoje(7),
    duracaoMin: 90,
    vagasTotal: 20,
    vagasDisponiveis: 20,
    preco: 0,
    categoriaId: categoriaFutebol.id,
    localId: localQuadraA.id,
    organizadorId: organizador.id,
    imagemUrl: 'https://via.placeholder.com/800x400?text=Futebol',
  });

  await garantir('evento', { titulo: 'Aula de Vôlei Iniciante' }, {
    titulo: 'Aula de Vôlei Iniciante',
    descricao: 'Aula gratuita de vôlei para iniciantes',
    dataHora: diasAPartirDeHoje(14),
    duracaoMin: 60,
    vagasTotal: 15,
    vagasDisponiveis: 15,
    preco: 0,
    categoriaId: categoriaVolei.id,
    localId: localQuadraA.id,
    organizadorId: organizador.id,
    imagemUrl: 'https://via.placeholder.com/800x400?text=Volei',
  });

  console.log('Seed concluído com sucesso!');
  console.log('Usuários de demonstração:');
  console.log('  Organizador: organizador@esporte.com / senha123');
  console.log('  Participante: joao@esporte.com / senha123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
