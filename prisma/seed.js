import { prisma } from '../src/lib/services/prismaClient.js';
import bcrypt from 'bcryptjs';
import { complementar } from './seed-complemento.js';
import { seedOrganizadorTeste } from './seed-organizador-teste.js';

// Dados FICTÍCIOS para a demonstração na feira (espelham as telas do Figma).
// Pode ser executado várias vezes: o que já existe não é duplicado nem apagado.

async function garantir(tabela, where, data) {
  const existente = await prisma[tabela].findFirst({ where });

  return existente ?? prisma[tabela].create({ data });
}

// Data relativa a hoje, no horário de Brasília (a demo sempre tem eventos futuros)
function dia(diasAPartirDeHoje, hora) {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  const data = new Date(`${hoje}T${hora}:00-03:00`);
  data.setUTCDate(data.getUTCDate() + diasAPartirDeHoje);
  return data;
}

async function main() {
  const senhaHash = await bcrypt.hash('senha123', Number(process.env.BCRYPT_SALT_ROUNDS) || 10);

  // ---------- Modalidades ----------
  const modalidades = {};
  for (const [nome, cor, icone] of [
    ['Futebol', '#10B981', 'futebol'],
    ['Vôlei', '#F59E0B', 'volei'],
    ['Beach Tennis', '#3B82F6', 'beach-tennis'],
    ['Basquete', '#6366F1', 'basquete'],
    ['Corrida', '#22C55E', 'corrida'],
    ['Tênis', '#EF4444', 'tennis'],
    ['Futsal', '#8B5CF6', 'futsal'],
    ['Handebol', '#F97316', 'handball'],
  ]) {
    modalidades[nome] = await garantir('categoria', { nome }, { nome, cor, icone });
  }

  // ---------- Locais (quadras) ----------
  const locais = {};
  for (const local of [
    {
      nome: 'Arena Parque Sul - Quadra 1', endereco: 'Av. das Nações, 1420', bairro: 'Parque Sul',
      cidade: 'Valinhos', cep: '13270-000', capacidade: 16, tipo: 'Society', precoHora: 180,
      comodidades: ['Iluminação LED', 'Vestiário com chuveiro', 'Estacionamento grátis'],
    },
    {
      nome: 'Complexo Vila Olímpia - Areia 3', endereco: 'Rua Funchal, 412', bairro: 'Vila Olímpia',
      cidade: 'Valinhos', cep: '13270-100', capacidade: 8, tipo: 'Areia', precoHora: 120,
      comodidades: ['Areia tratada', 'Ducha externa', 'Empréstimo de raquetes'],
    },
    {
      nome: 'Clube Pinheiros - Ginásio B', endereco: 'Rua Tucumã, 142', bairro: 'Jardim Europa',
      cidade: 'Valinhos', cep: '13270-200', capacidade: 12, tipo: 'Ginásio', precoHora: 160,
      comodidades: ['Piso flutuante', 'Ambiente climatizado', 'Placar eletrônico'],
    },
    {
      nome: 'Centro Esportivo Norte - Quadra A', endereco: 'Rua das Flores, 500', bairro: 'Vila Nova',
      cidade: 'Valinhos', cep: '13270-300', capacidade: 10, tipo: 'Quadra', precoHora: 150,
      comodidades: ['Iluminação', 'Vestiário', 'Bebedouro'],
    },
    {
      nome: 'Parque Municipal - Pista de Corrida', endereco: 'Av. Central, 1000', bairro: 'Centro',
      cidade: 'Valinhos', cep: '13270-400', capacidade: 50, tipo: 'Pista', precoHora: 0,
      comodidades: ['Pista de atletismo', 'Área verde', 'Bancos'],
    },
    {
      nome: 'Tênis Club Valinhos - Quadra 2', endereco: 'Rua do Tênis, 88', bairro: 'Jardim Primavera',
      cidade: 'Valinhos', cep: '13270-500', capacidade: 4, tipo: 'Quadra', precoHora: 100,
      comodidades: ['Saibro', 'Iluminação noturna', 'Vestiário'],
    },
  ]) {
    locais[local.nome] = await garantir('local', { nome: local.nome }, local);
  }

  // ---------- Usuários ----------
  const usuario = (email, dados) => prisma.usuario.upsert({
    where: { email },
    update: {},
    create: { email, senha: senhaHash, ...dados },
  });

  const lucas = await usuario('lucas@esporte.com', {
    nome: 'Lucas Mendes', papel: 'ORGANIZADOR', telefone: '11988888888', bairro: 'Parque Sul',
    bio: 'Organizador de peladas semanais e torneios amadores. Foco em pontualidade e respeito mútuo em quadra.',
  });

  // Contas fáceis para o grupo testar o login (e-mail ou telefone, senha 123456)
  const senhaFacil = await bcrypt.hash('123456', Number(process.env.BCRYPT_SALT_ROUNDS) || 10);
  for (const [email, nome, papel, telefone] of [
    ['atleta@teste.com', 'Atleta Teste', 'PARTICIPANTE', '11999990001'],
    ['organizador@teste.com', 'Organizador Teste', 'ORGANIZADOR', '11999990002'],
  ]) {
    await prisma.usuario.upsert({
      where: { email },
      update: {},
      create: { email, senha: senhaFacil, nome, papel, telefone, bairro: 'Centro' },
    });
  }

  const atletas = {};
  for (const [apelido, nome, posicao, vinculo] of [
    ['rafael', 'Rafael Monteiro', 'Goleiro', 'MENSALISTA'],
    ['thiago', 'Thiago Silva', 'Fixo', 'AVULSO'],
    ['camila', 'Camila Andrade', 'Ala', 'MENSALISTA'],
    ['lucasf', 'Lucas Ferreira', 'Pivô', 'MENSALISTA'],
    ['bruno', 'Bruno Pereira', 'Ala', 'AVULSO'],
    ['gabriel', 'Gabriel Souza', 'Goleiro', 'MENSALISTA'],
    ['mariana', 'Mariana Costa', 'Levantadora', 'AVULSO'],
    ['felipe', 'Felipe Rocha', 'Central', 'AVULSO'],
    ['juliana', 'Juliana Alves', 'Líbero', 'MENSALISTA'],
    ['rodrigo', 'Rodrigo Silva', 'Ponta', 'MENSALISTA'],
    ['ana', 'Ana Beatriz', 'Oposta', 'AVULSO'],
    ['pedro', 'Pedro Henrique', 'Central', 'AVULSO'],
    ['carla', 'Carla Nunes', 'Levantadora', 'MENSALISTA'],
    ['diego', 'Diego Ramos', 'Ponta', 'AVULSO'],
    ['bianca', 'Bianca Lopes', 'Líbero', 'AVULSO'],
  ]) {
    atletas[apelido] = await usuario(`${apelido}@esporte.com`, { nome, posicao, vinculo, papel: 'PARTICIPANTE' });
  }

  // ---------- Eventos com inscrições (só cria se o evento ainda não existir) ----------
  async function eventoDemo({ inscritos = [], presentes = [], fila = [], ...dados }) {
    const existente = await prisma.evento.findFirst({ where: { titulo: dados.titulo } });
    if (existente) return existente;

    return prisma.$transaction(async (tx) => {
      const ocupadas = inscritos.length + presentes.length;

      const evento = await tx.evento.create({
        data: { ...dados, organizadorId: lucas.id, vagasDisponiveis: dados.vagasTotal - ocupadas },
      });

      for (const atleta of inscritos) {
        await tx.inscricao.create({ data: { eventoId: evento.id, usuarioId: atleta.id } });
      }

      for (const atleta of presentes) {
        await tx.inscricao.create({
          data: { eventoId: evento.id, usuarioId: atleta.id, status: 'PRESENTE', checkinEm: new Date() },
        });
      }

      for (const [indice, atleta] of fila.entries()) {
        await tx.listaEspera.create({
          data: { eventoId: evento.id, usuarioId: atleta.id, posicao: indice + 1 },
        });
      }

      return evento;
    });
  }

  const a = atletas;

  // Futebol: tela de gestão do organizador (confirmados + check-ins)
  await eventoDemo({
    titulo: 'Futebol Society - Quarta 20h',
    descricao: 'Pelada semanal de futebol society, times sorteados na hora.',
    regras: 'Chuteira society obrigatória. Tolerância de 10 minutos.',
    dataHora: dia(1, '20:00'), duracaoMin: 90, vagasTotal: 16, preco: 25,
    nivel: 'INTERMEDIARIO', genero: 'MISTO',
    categoriaId: modalidades.Futebol.id, localId: locais['Arena Parque Sul - Quadra 1'].id,
    presentes: [a.rafael, a.thiago, a.lucasf, a.gabriel],
    inscritos: [a.camila, a.bruno],
  });

  // Beach Tennis com vagas livres
  await eventoDemo({
    titulo: 'Beach Tennis Misto',
    descricao: 'Duplas mistas, rodízio a cada 15 minutos.',
    dataHora: dia(2, '18:00'), duracaoMin: 60, vagasTotal: 6, preco: 30,
    nivel: 'INICIANTE', genero: 'MISTO',
    categoriaId: modalidades['Beach Tennis'].id, localId: locais['Complexo Vila Olímpia - Areia 3'].id,
    inscritos: [a.mariana, a.felipe, a.juliana],
  });

  // Vôlei LOTADO com 3 na fila: pronto para demonstrar a promoção automática
  await eventoDemo({
    titulo: 'Vôlei de Quadra 6x6',
    descricao: 'Vôlei misto 6x6, nível intermediário.',
    regras: 'Rodízio padrão 5x1 ou 6x2 conforme alinhamento prévio.',
    dataHora: dia(3, '19:30'), duracaoMin: 90, vagasTotal: 12, preco: 28,
    nivel: 'INTERMEDIARIO', genero: 'MISTO',
    categoriaId: modalidades['Vôlei'].id, localId: locais['Clube Pinheiros - Ginásio B'].id,
    inscritos: [a.rodrigo, a.rafael, a.thiago, a.camila, a.lucasf, a.bruno, a.gabriel, a.ana, a.pedro, a.carla, a.diego, a.bianca],
    fila: [a.mariana, a.felipe, a.juliana],
  });

  // Evento passado já finalizado, com avaliação (alimenta a média do organizador)
  const passado = await prisma.evento.findFirst({ where: { titulo: 'Rachão de Basquete 3x3' } });
  if (!passado) {
    const evento = await prisma.evento.create({
      data: {
        titulo: 'Rachão de Basquete 3x3', descricao: 'Basquete 3x3 de fim de semana.',
        dataHora: dia(-7, '09:00'), duracaoMin: 120, vagasTotal: 6, vagasDisponiveis: 4, status: 'FINALIZADO',
        categoriaId: modalidades.Basquete.id, localId: locais['Clube Pinheiros - Ginásio B'].id, organizadorId: lucas.id,
      },
    });

    for (const [atleta, nota, comentario] of [
      [a.rafael, 5, 'Organização impecável, começou no horário.'],
      [a.gabriel, 5, 'Times equilibrados, muito divertido.'],
    ]) {
      await prisma.inscricao.create({
        data: { eventoId: evento.id, usuarioId: atleta.id, status: 'PRESENTE', checkinEm: dia(-7, '08:55') },
      });
      await prisma.avaliacao.create({ data: { eventoId: evento.id, usuarioId: atleta.id, nota, comentario } });
    }
  }

  // ---------- Mais eventos futuros ----------
  await eventoDemo({
    titulo: 'Tênis de Mesa Noturno',
    descricao: 'Simples e duplas, rodízio a cada 10 minutos.',
    regras: 'Raquete própria. Calçado esportivo obrigatório.',
    dataHora: dia(2, '19:00'), duracaoMin: 90, vagasTotal: 8, preco: 20,
    nivel: 'LIVRE', genero: 'MISTO',
    categoriaId: modalidades.Tênis.id, localId: locais['Tênis Club Valinhos - Quadra 2'].id,
    inscritos: [a.camila, a.bruno, a.juliana],
  });

  await eventoDemo({
    titulo: 'Corrida ao Ar Livre - Domingo',
    descricao: 'Percurso de 5km pelo parque, nível iniciante.',
    regras: 'Chegada com 15 min de antecedência. Garrafa de água obrigatória.',
    dataHora: dia(5, '07:00'), duracaoMin: 60, vagasTotal: 50, preco: 0,
    nivel: 'INICIANTE', genero: 'MISTO',
    categoriaId: modalidades.Corrida.id, localId: locais['Parque Municipal - Pista de Corrida'].id,
    inscritos: [a.rafael, a.thiago, a.camila, a.mariana, a.felipe, a.juliana],
  });

  await eventoDemo({
    titulo: 'Futsal Sexta-feira',
    descricao: 'Futsal 5x5, times sorteados na hora.',
    regras: 'Chuteira de society. Sem contato físico excessivo.',
    dataHora: dia(4, '21:00'), duracaoMin: 60, vagasTotal: 10, preco: 15,
    nivel: 'INTERMEDIARIO', genero: 'MASCULINO',
    categoriaId: modalidades.Futsal.id, localId: locais['Arena Parque Sul - Quadra 1'].id,
    inscritos: [a.rodrigo, a.bruno, a.gabriel, a.pedro, a.diego],
  });

  await complementar({ senhaHash, lucas, atletas });
  await seedOrganizadorTeste();

  console.log('Seed concluído com sucesso!');
  console.log('Contas fáceis (senha: 123456): atleta@teste.com (11999990001) e organizador@teste.com (11999990002)');
  console.log('Usuários de demonstração (senha: senha123):');
  console.log('  Organizadores: lucas@esporte.com, patricia@esporte.com, marcos@esporte.com, renata@esporte.com');
  console.log('  Atletas:       rodrigo@esporte.com (vôlei lotado), mariana@esporte.com (1ª da fila do vôlei), rafael@esporte.com (avaliações)');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
