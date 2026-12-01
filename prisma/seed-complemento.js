import { prisma } from '../src/lib/services/prismaClient.js';
import {
  MODALIDADES, LOCAIS, ORGANIZADORES, ATLETAS_ORIGINAIS, ATLETAS_NOVOS, EVENTOS, DESCRICOES, COMENTARIOS, foto, avatar,
} from './seed-dados.js';

// Complemento do seed: mais modalidades, locais, usuários, eventos (passados, futuros, cancelados e lotados),
// inscrições, fila, check-ins, avaliações, reservas, notificações e imagens.
// Idempotente e não destrutivo: só cria o que falta e só preenche campos vazios (nunca apaga nem troca senhas).
// Respeita as regras de negócio: vagas <= capacidade do local (RN18), sem choque de horário no local (RN11)
// nem do atleta (RN15), fila só em evento lotado (RN02), avaliação só de quem fez check-in (RN06/RN07),
// evento cancelado cancela inscrições e notifica (RN12), vagasDisponiveis coerente (RN14).

const MIN = 60 * 1000;
const HORA = 60 * MIN;
const DIA = 24 * HORA;

// Gerador pseudoaleatório determinístico (mesma escolha a cada execução)
const hash = (texto) => [...texto].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0), 2166136261);
const aleatorio = (semente) => {
  let a = hash(semente);
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const embaralhar = (lista, rnd) => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

// Data no fuso de Brasília relativa a hoje
const dia = (dias, hora) => {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  const data = new Date(`${hoje}T${hora}:00-03:00`);
  return new Date(data.getTime() + dias * DIA);
};

const sobrepoe = (a, b) => a.ini < b.fim && b.ini < a.fim;

export async function complementar({ senhaHash, lucas, atletas: atletasOriginais }) {
  const agora = new Date();

  // ---------- Modalidades (com descrição e imagem) ----------
  const categorias = {};
  for (const [nome, cor, icone, descricao, chaveFoto] of MODALIDADES) {
    let cat = await prisma.categoria.findUnique({ where: { nome } });
    if (!cat) cat = await prisma.categoria.create({ data: { nome, cor, icone, descricao, imagemUrl: foto(chaveFoto) } });
    else if (!cat.imagemUrl || !cat.descricao) {
      cat = await prisma.categoria.update({
        where: { id: cat.id },
        data: { imagemUrl: cat.imagemUrl ?? foto(chaveFoto), descricao: cat.descricao ?? descricao },
      });
    }
    categorias[nome] = cat;
  }

  // ---------- Locais (novos + foto nos existentes) ----------
  const locais = {};
  for (const { foto: chaveFoto, ...dados } of LOCAIS) {
    let local = await prisma.local.findFirst({ where: { nome: dados.nome } });
    if (!local && dados.endereco) local = await prisma.local.create({ data: { ...dados, fotoUrl: foto(chaveFoto) } });
    if (!local) continue;
    if (!local.fotoUrl) local = await prisma.local.update({ where: { id: local.id }, data: { fotoUrl: foto(chaveFoto) } });
    locais[local.nome] = local;
  }

  // ---------- Usuários (os existentes são preservados; só completa perfil vazio) ----------
  const organizadores = { lucas };
  if (!lucas.fotoUrl) await prisma.usuario.update({ where: { id: lucas.id }, data: { fotoUrl: avatar('lucas') } });
  for (const [apelido, nome, bairro, telefone, bio] of ORGANIZADORES) {
    organizadores[apelido] = await prisma.usuario.upsert({
      where: { email: `${apelido}@esporte.com` },
      update: {},
      create: { email: `${apelido}@esporte.com`, senha: senhaHash, nome, papel: 'ORGANIZADOR', bairro, telefone, bio, fotoUrl: avatar(apelido) },
    });
  }

  const atletas = []; // { id, apelido, sexo }
  for (const [apelido, [sexo, bairro, bio]] of Object.entries(ATLETAS_ORIGINAIS)) {
    const u = atletasOriginais[apelido] ?? await prisma.usuario.findUnique({ where: { email: `${apelido}@esporte.com` } });
    if (!u) continue;
    await prisma.usuario.update({
      where: { id: u.id },
      data: { fotoUrl: u.fotoUrl ?? avatar(apelido), bairro: u.bairro ?? bairro, bio: u.bio ?? bio },
    });
    atletas.push({ id: u.id, apelido, sexo });
  }
  for (const [apelido, nome, sexo, bairro, posicao, vinculo] of ATLETAS_NOVOS) {
    const telefone = `1998${String(hash(apelido)).slice(-7).padStart(7, '0')}`;
    const u = await prisma.usuario.upsert({
      where: { email: `${apelido}@esporte.com` },
      update: {},
      create: {
        email: `${apelido}@esporte.com`, senha: senhaHash, nome, papel: 'PARTICIPANTE', bairro, posicao, vinculo, telefone,
        bio: `${posicao} • ${bairro}. Pratico esporte em grupo pela comunidade.`, fotoUrl: avatar(apelido),
      },
    });
    atletas.push({ id: u.id, apelido, sexo });
  }
  const nomeDe = Object.fromEntries((await prisma.usuario.findMany({ select: { id: true, nome: true } })).map((u) => [u.id, u.nome]));

  // ---------- Correção RN18: evento antigo com mais vagas que a capacidade do local ----------
  const mesa = await prisma.evento.findFirst({ where: { titulo: 'Tênis de Mesa Noturno' }, include: { local: true } });
  const salaoMesa = locais['Centro de Tênis de Mesa Vila Santana'];
  if (mesa && salaoMesa && mesa.local.capacidade && mesa.vagasTotal > mesa.local.capacidade) {
    await prisma.evento.update({ where: { id: mesa.id }, data: { localId: salaoMesa.id, categoriaId: categorias['Tênis de Mesa'].id } });
    console.log('Corrigido: "Tênis de Mesa Noturno" movido para um salão com capacidade compatível');
  }

  // ---------- Agenda atual (locais e atletas ocupados) ----------
  const ocupacaoLocal = new Map();
  const ocupacaoAtleta = new Map();
  const marcar = (mapa, id, intervalo) => { if (!mapa.has(id)) mapa.set(id, []); mapa.get(id).push(intervalo); };
  const livre = (mapa, id, intervalo) => !(mapa.get(id) || []).some((x) => sobrepoe(x, intervalo));

  const eventosAtivos = await prisma.evento.findMany({
    where: { status: { not: 'CANCELADO' } },
    select: { id: true, localId: true, dataHora: true, duracaoMin: true, inscricoes: { where: { status: { not: 'CANCELADO' } }, select: { usuarioId: true } }, listaEspera: { select: { usuarioId: true } } },
  });
  for (const e of eventosAtivos) {
    const intervalo = { ini: e.dataHora.getTime(), fim: e.dataHora.getTime() + e.duracaoMin * MIN };
    marcar(ocupacaoLocal, e.localId, intervalo);
    for (const i of [...e.inscricoes, ...e.listaEspera]) marcar(ocupacaoAtleta, i.usuarioId, intervalo);
  }
  for (const r of await prisma.reserva.findMany({ where: { status: { not: 'CANCELADA' } } })) {
    marcar(ocupacaoLocal, r.localId, { ini: r.dataHoraInicio.getTime(), fim: r.dataHoraFim.getTime() });
  }

  // ---------- Eventos novos ----------
  let criados = 0;
  for (const [indice, def] of EVENTOS.entries()) {
    const [titulo, modalidade, nomeLocal, apelidoOrg, dias, hora, duracaoMin, vagasTotal, preco, nivel, genero, situacao, ocupacao, motivo] = def;
    if (await prisma.evento.findFirst({ where: { titulo } })) continue;
    const local = locais[nomeLocal];
    const categoria = categorias[modalidade];
    const organizador = organizadores[apelidoOrg];
    if (!local || !categoria || !organizador) { console.warn('Ignorado (dependência ausente):', titulo); continue; }
    if (local.capacidade && vagasTotal > local.capacidade) throw new Error(`RN18 violada no seed: ${titulo}`);

    // RN11: se o local estiver ocupado, empurra o horário de 2 em 2 horas
    let dataHora = dia(dias, hora);
    let intervalo = { ini: dataHora.getTime(), fim: dataHora.getTime() + duracaoMin * MIN };
    for (let t = 0; situacao !== 'cancelado' && !livre(ocupacaoLocal, local.id, intervalo) && t < 6; t++) {
      dataHora = new Date(dataHora.getTime() + 2 * HORA);
      intervalo = { ini: dataHora.getTime(), fim: dataHora.getTime() + duracaoMin * MIN };
    }

    const rnd = aleatorio(titulo);
    const [descricao, regras] = DESCRICOES[modalidade];
    const fila = typeof ocupacao === 'object' ? ocupacao.lotado : 0;
    const quantos = fila ? vagasTotal : Math.max(1, Math.round(vagasTotal * ocupacao));
    const promover = situacao === 'ativo' && !fila && quantos >= 4 && indice % 3 === 0; // alguém cancelou e o 1º da fila subiu
    const extraCancelado = (situacao === 'finalizado' && indice % 4 === 0) || promover ? 1 : 0;

    const candidatos = embaralhar(atletas, rnd)
      .filter((a) => genero === 'MISTO' || a.sexo === (genero === 'FEMININO' ? 'F' : 'M'))
      .filter((a) => situacao === 'cancelado' || livre(ocupacaoAtleta, a.id, intervalo));
    const escolhidos = candidatos.slice(0, quantos);
    const naFila = fila ? candidatos.slice(quantos, quantos + fila) : [];
    const desistentes = candidatos.slice(quantos + fila, quantos + fila + extraCancelado);

    const inicio = dataHora.getTime();
    const dataInscricao = (k) => new Date(Math.min(agora.getTime() - (k + 1) * 37 * MIN, inicio - DIA - k * 41 * MIN) - Math.floor(rnd() * 3) * DIA);
    const canceladoEm = situacao === 'cancelado' ? new Date(Math.min(inicio - 20 * HORA, agora.getTime() - HORA)) : null;

    const inscricoes = [];
    const notificacoes = [];
    const avaliacoes = [];
    escolhidos.forEach((a, k) => {
      const base = { usuarioId: a.id, dataInscricao: dataInscricao(k), origem: 'DIRETA', status: 'CONFIRMADO' };
      if (situacao === 'finalizado') {
        const faltou = k > 0 && k % 9 === 0; // ~10% não compareceu
        if (!faltou) Object.assign(base, { status: 'PRESENTE', checkinEm: new Date(inicio - (5 + Math.floor(rnd() * 40)) * MIN) });
      }
      if (situacao === 'cancelado') Object.assign(base, { status: 'CANCELADO', canceladaEm: canceladoEm, canceladaPorId: organizador.id });
      if (promover && k === escolhidos.length - 1) base.origem = 'LISTA_ESPERA';
      inscricoes.push(base);
    });
    desistentes.forEach((a, k) => inscricoes.push({
      usuarioId: a.id, dataInscricao: dataInscricao(quantos + k), status: 'CANCELADO', origem: 'DIRETA',
      canceladaEm: new Date(Math.min(inicio - 6 * HORA, agora.getTime() - 2 * HORA)), canceladaPorId: a.id,
    }));

    const ocupadas = inscricoes.filter((i) => i.status !== 'CANCELADO').length;
    const passado = inicio < agora.getTime();

    for (const i of inscricoes) {
      const lida = passado || rnd() < 0.5 ? new Date(i.dataInscricao.getTime() + 2 * HORA) : null;
      notificacoes.push({ usuarioId: i.usuarioId, tipo: 'INSCRICAO_CONFIRMADA', titulo: 'Inscrição confirmada!', mensagem: `Sua vaga em "${titulo}" foi reservada.`, criadoEm: i.dataInscricao, lidaEm: lida });
      if (i.origem === 'LISTA_ESPERA') {
        notificacoes.push({ usuarioId: i.usuarioId, tipo: 'PROMOVIDO_DA_FILA', titulo: 'Vaga liberada: você está confirmado!', mensagem: `Uma vaga abriu em "${titulo}" e você saiu da lista de espera. Sua presença está confirmada.`, criadoEm: new Date(agora.getTime() - 3 * HORA), lidaEm: null });
      }
      if (situacao === 'cancelado') {
        notificacoes.push({ usuarioId: i.usuarioId, tipo: 'EVENTO_CANCELADO', titulo: 'Evento cancelado', mensagem: `"${titulo}" foi cancelado pelo organizador. Motivo: ${motivo}`, criadoEm: canceladoEm, lidaEm: passado ? new Date(canceladoEm.getTime() + HORA) : null });
      }
    }
    naFila.forEach((a, k) => notificacoes.push({ usuarioId: a.id, tipo: 'LISTA_ESPERA', titulo: 'Você entrou na lista de espera', mensagem: `"${titulo}" está lotado. Você é o ${k + 1}º da fila e será avisado se uma vaga abrir.`, criadoEm: new Date(agora.getTime() - (k + 1) * 5 * HORA), lidaEm: null }));

    if (situacao === 'finalizado') {
      inscricoes.filter((i) => i.status === 'PRESENTE').forEach((i, k) => {
        if (rnd() < 0.6) {
          const nota = k % 7 === 3 ? 3 : (rnd() < 0.65 ? 5 : 4);
          const lista = COMENTARIOS[nota];
          avaliacoes.push({ usuarioId: i.usuarioId, nota, comentario: rnd() < 0.85 ? lista[Math.floor(rnd() * lista.length)] : null, criadoEm: new Date(intervalo.fim + (2 + k) * HORA) });
        }
      });
    }

    const imagens = await prisma.evento.count({ where: { categoriaId: categoria.id } });
    await prisma.$transaction(async (tx) => {
      const evento = await tx.evento.create({
        data: {
          titulo, descricao: `${descricao} Organização: ${nomeDe[organizador.id]}.`, regras, dataHora, duracaoMin, vagasTotal,
          vagasDisponiveis: vagasTotal - ocupadas, preco, nivel, genero,
          status: situacao === 'finalizado' ? 'FINALIZADO' : situacao === 'cancelado' ? 'CANCELADO' : 'ATIVO',
          motivoCancelamento: situacao === 'cancelado' ? motivo : null, canceladoEm,
          categoriaId: categoria.id, localId: local.id, organizadorId: organizador.id,
          imagemUrl: imagemDoEvento(modalidade, imagens),
          criadoEm: new Date(Math.min(inicio - 15 * DIA, agora.getTime() - 15 * DIA)),
        },
      });
      await tx.inscricao.createMany({ data: inscricoes.map((i) => ({ ...i, eventoId: evento.id })) });
      if (naFila.length) await tx.listaEspera.createMany({ data: naFila.map((a, k) => ({ eventoId: evento.id, usuarioId: a.id, posicao: k + 1, dataEntrada: new Date(agora.getTime() - (k + 1) * 5 * HORA) })) });
      if (avaliacoes.length) await tx.avaliacao.createMany({ data: avaliacoes.map((a) => ({ ...a, eventoId: evento.id })) });
      await tx.notificacao.createMany({ data: notificacoes.map((n) => ({ ...n, eventoId: evento.id })) });
    }, { timeout: 30000 });

    if (situacao !== 'cancelado') {
      marcar(ocupacaoLocal, local.id, intervalo);
      for (const i of inscricoes) if (i.status !== 'CANCELADO') marcar(ocupacaoAtleta, i.usuarioId, intervalo);
      for (const a of naFila) marcar(ocupacaoAtleta, a.id, intervalo);
    }
    criados++;
  }

  // ---------- Imagem nos eventos antigos que ainda não têm ----------
  const semImagem = await prisma.evento.findMany({ where: { imagemUrl: null }, include: { categoria: true }, orderBy: { id: 'asc' } });
  for (const [k, e] of semImagem.entries()) {
    await prisma.evento.update({ where: { id: e.id }, data: { imagemUrl: imagemDoEvento(e.categoria.nome, k) } });
  }

  // ---------- Notificação de fila para quem já estava na lista de espera ----------
  const filaAntiga = await prisma.listaEspera.findMany({ include: { evento: true } });
  for (const f of filaAntiga) {
    const existe = await prisma.notificacao.findFirst({ where: { usuarioId: f.usuarioId, eventoId: f.eventoId, tipo: 'LISTA_ESPERA' } });
    if (!existe) {
      await prisma.notificacao.create({ data: { usuarioId: f.usuarioId, eventoId: f.eventoId, tipo: 'LISTA_ESPERA', titulo: 'Você entrou na lista de espera', mensagem: `"${f.evento.titulo}" está lotado. Você é o ${f.posicao}º da fila e será avisado se uma vaga abrir.`, criadoEm: f.dataEntrada } });
    }
  }

  // ---------- Reservas de quadra ----------
  if (await prisma.reserva.count() < 10) {
    const rnd = aleatorio('reservas');
    const pagos = Object.values(locais).filter((l) => Number(l.precoHora) > 0);
    let feitas = 0;
    for (let k = 0; k < 28; k++) {
      const atleta = atletas[(k * 7) % atletas.length];
      const local = pagos[(k * 5) % pagos.length];
      const dias = k < 10 ? -(2 + k * 2) : (k - 9);
      const horas = 1 + (k % 2);
      let inicio = dia(dias, ['07:00', '10:00', '12:00', '17:00', '18:00', '21:00'][k % 6]);
      let intervalo = { ini: inicio.getTime(), fim: inicio.getTime() + horas * HORA };
      let t = 0;
      while ((!livre(ocupacaoLocal, local.id, intervalo) || !livre(ocupacaoAtleta, atleta.id, intervalo)) && t < 8) {
        inicio = new Date(inicio.getTime() + DIA); intervalo = { ini: inicio.getTime(), fim: inicio.getTime() + horas * HORA }; t++;
      }
      if (t === 8) continue;
      const passado = intervalo.fim < agora.getTime();
      const status = k % 7 === 5 ? 'CANCELADA' : passado ? 'CONFIRMADA' : (rnd() < 0.5 ? 'CONFIRMADA' : 'PENDENTE');
      await prisma.reserva.create({
        data: {
          localId: local.id, usuarioId: atleta.id, dataHoraInicio: inicio, dataHoraFim: new Date(intervalo.fim),
          valorTotal: Number(local.precoHora) * horas, status,
          observacao: ['Racha entre amigos', 'Treino da equipe', 'Aniversário com jogo', null, 'Aula particular'][k % 5],
          criadoEm: new Date(Math.min(intervalo.ini - 3 * DIA, agora.getTime() - HORA)),
        },
      });
      if (status !== 'CANCELADA') { marcar(ocupacaoLocal, local.id, intervalo); marcar(ocupacaoAtleta, atleta.id, intervalo); }
      feitas++;
    }
    console.log(`Reservas criadas: ${feitas}`);
  }

  console.log(`Complemento do seed: ${criados} eventos novos.`);
}

function imagemDoEvento(modalidade, indice) {
  const POOL = {
    Futebol: ['futebol_1', 'futebol_8', 'futebol_10', 'futebol_0'],
    'Vôlei': ['volei_0', 'volei_8', 'volei_10'],
    'Beach Tennis': ['beach_tennis_3', 'beach_tennis_2', 'beach_tennis_6'],
    Basquete: ['basquete_0', 'basquete_9', 'basquete_10'],
    Corrida: ['corrida_4', 'corrida_1', 'corrida_9'],
    'Tênis': ['quadra_saibro_5', 'tenis_5', 'tenis_0'],
    Futsal: ['futsal_6', 'futsal_7', 'futsal_1'],
    Handebol: ['handebol_4', 'handebol_6', 'handebol_1'],
    'Futevôlei': ['futevolei_3', 'futevolei_6', 'futevolei_5'],
    'Tênis de Mesa': ['tenis_mesa_7', 'tenis_mesa_10', 'tenis_mesa_2'],
    Ciclismo: ['ciclismo_9', 'ciclismo_10', 'ciclismo_0'],
    'Natação': ['natacao_2', 'natacao_7', 'natacao_0'],
    Funcional: ['funcional_5', 'funcional_2'],
    Skate: ['skate_0', 'skate_8'],
    'Vôlei de Praia': ['volei_praia_0', 'volei_praia_7'],
  };
  const lista = POOL[modalidade] || POOL.Futebol;
  return foto(lista[indice % lista.length]);
}
