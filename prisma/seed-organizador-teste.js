import { prisma } from '../src/lib/services/prismaClient.js';
import { foto } from './seed-dados.js';

// Eventos permanentes da conta organizador@teste.com (idempotente, não apaga nada).
// Fotos reutilizam as já creditadas em docs/creditos-imagens.md.

function dia(diasAPartirDeHoje, hora) {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  const data = new Date(`${hoje}T${hora}:00-03:00`);
  data.setUTCDate(data.getUTCDate() + diasAPartirDeHoje);
  return data;
}

const sobrepoe = (iniA, fimA, iniB, fimB) => iniA < fimB && iniB < fimA;

export async function seedOrganizadorTeste() {
  const org = await prisma.usuario.findUnique({ where: { email: 'organizador@teste.com' } });
  if (!org) return;

  const categoria = async (nome) => prisma.categoria.findUnique({ where: { nome } });
  const local = async (nome) => prisma.local.findFirst({ where: { nome } });
  const usuario = async (email) => prisma.usuario.findUnique({ where: { email } });

  const eventos = [
    {
      titulo: 'Futsal de Sexta no Centro Norte',
      descricao: 'Futsal 5x5 no Centro Esportivo Norte. Times sorteados na hora, jogo de dois tempos.',
      regras: 'Chuteira de futsal. Sem entrada dura. Tolerância de 10 minutos.',
      dataHora: dia(8, '21:00'), duracaoMin: 60, vagasTotal: 10, preco: 15,
      genero: 'MISTO', nivel: 'INTERMEDIARIO',
      categoria: await categoria('Futsal'),
      local: await local('Centro Esportivo Norte - Quadra A'),
      imagemUrl: foto('futsal_5'),
      inscritos: ['rodrigo@esporte.com', 'thiago@esporte.com', 'gabriel@esporte.com', 'pedro@esporte.com', 'diego@esporte.com', 'lucasf@esporte.com', 'caio@esporte.com', 'henrique@esporte.com'],
    },
    {
      titulo: 'Pelada de Sábado - Society no Parque Sul',
      descricao: 'Pelada aberta de society, times montados na hora e jogo corrido de 10 minutos. Traga chuteira e garrafa de água.',
      regras: 'Chuteira society obrigatória. Tolerância de 10 minutos. Coletes fornecidos pela organização.',
      dataHora: dia(9, '10:00'), duracaoMin: 90, vagasTotal: 14, preco: 25,
      genero: 'MISTO', nivel: 'INTERMEDIARIO',
      categoria: await categoria('Futebol'),
      local: await local('Arena Parque Sul - Quadra 1'),
      imagemUrl: foto('futebol_8'),
      inscritos: ['atleta@teste.com', 'rafael@esporte.com', 'thiago@esporte.com', 'camila@esporte.com', 'bruno@esporte.com', 'gabriel@esporte.com', 'lucasf@esporte.com'],
    },
    {
      titulo: 'Beach Tennis - Domingo na Areia',
      descricao: 'Duplas mistas no Complexo Vila Olímpia. Rodízio a cada 15 minutos, raquetes disponíveis para empréstimo.',
      regras: 'Jogo descalço ou com tênis de areia. Protetor solar recomendado.',
      dataHora: dia(10, '16:00'), duracaoMin: 60, vagasTotal: 8, preco: 30,
      genero: 'MISTO', nivel: 'INICIANTE',
      categoria: await categoria('Beach Tennis'),
      local: await local('Complexo Vila Olímpia - Areia 3'),
      imagemUrl: foto('beach_tennis_3'),
      inscritos: ['mariana@esporte.com', 'juliana@esporte.com', 'carla@esporte.com'],
    },
    {
      titulo: 'Basquete 3x3 - Terça no Ginásio',
      descricao: 'Racha de basquete 3x3 no Ginásio da Vila Santana. Rodízio a cada dois pontos, clima leve e competitivo.',
      regras: 'Tênis com solado claro. Chegue 10 minutos antes para o aquecimento.',
      dataHora: dia(12, '19:30'), duracaoMin: 90, vagasTotal: 12, preco: 20,
      genero: 'MISTO', nivel: 'LIVRE',
      categoria: await categoria('Basquete'),
      local: await local('Ginásio Poliesportivo Vila Santana'),
      imagemUrl: foto('basquete_1'),
      inscritos: ['felipe@esporte.com', 'diego@esporte.com', 'pedro@esporte.com', 'ana@esporte.com'],
    },
    {
      titulo: 'Tênis de Mesa - Noite de Jogos',
      descricao: 'Simples e duplas no salão da Vila Santana. Rodízio a cada 10 minutos, para todos os níveis.',
      regras: 'Raquete própria. Calçado esportivo obrigatório.',
      dataHora: dia(14, '20:00'), duracaoMin: 90, vagasTotal: 10, preco: 18,
      genero: 'MISTO', nivel: 'LIVRE',
      categoria: await categoria('Tênis de Mesa'),
      local: await local('Centro de Tênis de Mesa Vila Santana'),
      imagemUrl: foto('tenis_mesa_3'),
      inscritos: ['bruno@esporte.com', 'bianca@esporte.com', 'leticia@esporte.com'],
    },
    {
      titulo: 'Corrida de 5 km no Parque Municipal',
      descricao: 'Treino em grupo de 5 km na pista do Parque Municipal. Ritmo de iniciante, com alongamento no fim.',
      regras: 'Chegada com 15 minutos de antecedência. Garrafa de água obrigatória. Evento gratuito.',
      dataHora: dia(17, '07:00'), duracaoMin: 60, vagasTotal: 30, preco: 0,
      genero: 'MISTO', nivel: 'INICIANTE',
      categoria: await categoria('Corrida'),
      local: await local('Parque Municipal - Pista de Corrida'),
      imagemUrl: foto('corrida_6'),
      inscritos: ['atleta@teste.com', 'rafael@esporte.com', 'camila@esporte.com', 'mariana@esporte.com', 'juliana@esporte.com', 'aline@esporte.com', 'beatriz@esporte.com', 'eduardo@esporte.com'],
    },
  ];

  for (const ev of eventos) {
    if (!ev.categoria || !ev.local) {
      console.log(`Seed organizador teste: pulando "${ev.titulo}" (esporte ou local ainda não existe)`);
      continue;
    }

    const jaTem = await prisma.evento.findFirst({ where: { titulo: ev.titulo, organizadorId: org.id } });
    if (jaTem) continue;

    const ini = ev.dataHora;
    const fim = new Date(ini.getTime() + ev.duracaoMin * 60 * 1000);
    const candidatos = await prisma.evento.findMany({
      where: { localId: ev.local.id, status: 'ATIVO', dataHora: { lt: fim } },
      select: { titulo: true, dataHora: true, duracaoMin: true },
    });
    const conflito = candidatos.find((c) => sobrepoe(ini, fim, c.dataHora, new Date(c.dataHora.getTime() + c.duracaoMin * 60 * 1000)));
    if (conflito) {
      console.log(`Seed organizador teste: pulando "${ev.titulo}" (choque com "${conflito.titulo}")`);
      continue;
    }

    const inscritos = [];
    for (const email of ev.inscritos) {
      const u = await usuario(email);
      if (u) inscritos.push(u);
    }

    await prisma.$transaction(async (tx) => {
      const evento = await tx.evento.create({
        data: {
          titulo: ev.titulo, descricao: ev.descricao, regras: ev.regras,
          dataHora: ev.dataHora, duracaoMin: ev.duracaoMin,
          vagasTotal: ev.vagasTotal, vagasDisponiveis: ev.vagasTotal - inscritos.length,
          preco: ev.preco, genero: ev.genero, nivel: ev.nivel,
          categoriaId: ev.categoria.id, localId: ev.local.id,
          organizadorId: org.id, imagemUrl: ev.imagemUrl,
        },
      });
      for (const atleta of inscritos) {
        await tx.inscricao.create({ data: { eventoId: evento.id, usuarioId: atleta.id } });
      }
    });
  }

  console.log('Seed do organizador@teste.com: 6 eventos de demonstração conferidos.');
}
