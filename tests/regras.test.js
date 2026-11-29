import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/lib/services/prismaClient.js';
import {
  limparBanco,
  criarUsuario,
  criarCategoria,
  criarLocal,
  criarEvento,
} from './setup.js';

beforeEach(async () => {
  await limparBanco();
});

async function fazerLogin(email) {
  const res = await request(app).post('/api/auth/login').send({ email, senha: 'senha123' });
  expect(res.status).toBe(200);
  return res.body.token;
}

function dadosEvento(categoria, local, dataHora, extras = {}) {
  return {
    titulo: 'Partida Nova',
    descricao: 'Descrição da partida',
    dataHora: dataHora.toISOString(),
    duracaoMin: 60,
    vagasTotal: 10,
    preco: 0,
    categoriaId: categoria.id,
    localId: local.id,
    ...extras,
  };
}

async function eventoComVagas(categoria, local, organizador, vagasTotal, vagasDisponiveis) {
  const futuro = new Date();
  futuro.setDate(futuro.getDate() + 10);

  return prisma.evento.create({
    data: {
      titulo: 'Evento com Fila', descricao: 'Desc', dataHora: futuro, duracaoMin: 60,
      vagasTotal, vagasDisponiveis, categoriaId: categoria.id, localId: local.id, organizadorId: organizador.id,
    },
  });
}

describe('Reserva do local (choque de horário)', () => {
  it('não deve criar evento no mesmo local em horário sobreposto', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    const existente = await criarEvento(categoria, local, organizador); // 60 min
    const token = await fazerLogin('organizador@teste.com');

    const meiaHoraDepois = new Date(existente.dataHora.getTime() + 30 * 60 * 1000);

    const res = await request(app)
      .post('/api/eventos')
      .set('Authorization', `Bearer ${token}`)
      .send(dadosEvento(categoria, local, meiaHoraDepois));

    expect(res.status).toBe(409);
  });

  it('deve permitir evento logo depois do término do outro', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    const existente = await criarEvento(categoria, local, organizador);
    const token = await fazerLogin('organizador@teste.com');

    const noFim = new Date(existente.dataHora.getTime() + 60 * 60 * 1000);

    const res = await request(app)
      .post('/api/eventos')
      .set('Authorization', `Bearer ${token}`)
      .send(dadosEvento(categoria, local, noFim));

    expect(res.status).toBe(201);
    expect(res.body.data.genero).toBe('MISTO');
  });
});

describe('Cancelar e finalizar evento', () => {
  it('deve cancelar o evento, cancelar inscrições e notificar o atleta', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    const evento = await criarEvento(categoria, local, organizador);
    const atleta = await criarUsuario();

    const tokenAtleta = await fazerLogin('usuario@teste.com');
    const tokenOrganizador = await fazerLogin('organizador@teste.com');

    const inscricao = await request(app)
      .post('/api/inscricoes')
      .set('Authorization', `Bearer ${tokenAtleta}`)
      .send({ eventoId: evento.id });
    expect(inscricao.status).toBe(201);

    const res = await request(app)
      .patch(`/api/eventos/${evento.id}/cancelar`)
      .set('Authorization', `Bearer ${tokenOrganizador}`)
      .send({ motivo: 'Chuva forte' });

    expect(res.status).toBe(200);
    expect(res.body.data.evento.status).toBe('CANCELADO');
    expect(res.body.data.inscricoesCanceladas).toBe(1);

    const inscricaoNoBanco = await prisma.inscricao.findUnique({ where: { id: inscricao.body.data.id } });
    expect(inscricaoNoBanco.status).toBe('CANCELADO');

    const aviso = await prisma.notificacao.findFirst({
      where: { usuarioId: atleta.id, tipo: 'EVENTO_CANCELADO' },
    });
    expect(aviso).not.toBeNull();

    // Evento cancelado não aceita nova inscrição nem edição
    const novaInscricao = await request(app)
      .post('/api/inscricoes')
      .set('Authorization', `Bearer ${tokenAtleta}`)
      .send({ eventoId: evento.id });
    expect(novaInscricao.status).toBe(400);
  });

  it('não deve permitir que outro organizador cancele o evento', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const dono = await criarUsuario(true);
    const evento = await criarEvento(categoria, local, dono);

    await criarUsuario(true, 'outro.organizador@teste.com');
    const tokenOutro = await fazerLogin('outro.organizador@teste.com');

    const res = await request(app)
      .patch(`/api/eventos/${evento.id}/cancelar`)
      .set('Authorization', `Bearer ${tokenOutro}`);

    expect(res.status).toBe(403);
  });

  it('não deve finalizar evento que ainda não começou', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    const evento = await criarEvento(categoria, local, organizador);
    const token = await fazerLogin('organizador@teste.com');

    const res = await request(app)
      .patch(`/api/eventos/${evento.id}/finalizar`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
  });
});

describe('Lista de espera e notificações', () => {
  it('deve promover o 1º da fila e notificá-lo quando alguém cancelar', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    const evento = await eventoComVagas(categoria, local, organizador, 1, 1);

    await criarUsuario();
    const segundo = await criarUsuario(false, 'segundo@teste.com');

    const token1 = await fazerLogin('usuario@teste.com');
    const token2 = await fazerLogin('segundo@teste.com');
    const tokenOrganizador = await fazerLogin('organizador@teste.com');

    const vaga = await request(app)
      .post('/api/inscricoes')
      .set('Authorization', `Bearer ${token1}`)
      .send({ eventoId: evento.id });
    expect(vaga.status).toBe(201);

    const fila = await request(app)
      .post('/api/inscricoes')
      .set('Authorization', `Bearer ${token2}`)
      .send({ eventoId: evento.id });
    expect(fila.status).toBe(202);

    const filaDoEvento = await request(app)
      .get(`/api/inscricoes/evento/${evento.id}/espera`)
      .set('Authorization', `Bearer ${tokenOrganizador}`);
    expect(filaDoEvento.status).toBe(200);
    expect(filaDoEvento.body.data).toHaveLength(1);
    expect(filaDoEvento.body.data[0].posicao).toBe(1);

    await request(app)
      .patch(`/api/inscricoes/${vaga.body.data.id}/cancelar`)
      .set('Authorization', `Bearer ${token1}`);

    const notificacoes = await request(app)
      .get('/api/notificacoes?naoLidas=true')
      .set('Authorization', `Bearer ${token2}`);

    expect(notificacoes.status).toBe(200);
    expect(notificacoes.body.data.map((n) => n.tipo)).toContain('PROMOVIDO_DA_FILA');

    const promovida = await prisma.inscricao.findUnique({
      where: { eventoId_usuarioId: { eventoId: evento.id, usuarioId: segundo.id } },
    });
    expect(promovida.status).toBe('CONFIRMADO');
    expect(promovida.origem).toBe('LISTA_ESPERA');

    const lidas = await request(app)
      .patch('/api/notificacoes/lidas')
      .set('Authorization', `Bearer ${token2}`);
    expect(lidas.status).toBe(200);

    const depois = await request(app)
      .get('/api/notificacoes?naoLidas=true')
      .set('Authorization', `Bearer ${token2}`);
    expect(depois.body.naoLidas).toBe(0);
  });

  it('deve permitir sair da lista de espera', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    const evento = await eventoComVagas(categoria, local, organizador, 1, 0);

    await criarUsuario();
    const token = await fazerLogin('usuario@teste.com');

    const fila = await request(app)
      .post('/api/inscricoes')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventoId: evento.id });
    expect(fila.status).toBe(202);

    const minhas = await request(app)
      .get('/api/inscricoes/minhas/espera')
      .set('Authorization', `Bearer ${token}`);
    expect(minhas.body.data).toHaveLength(1);

    const saida = await request(app)
      .delete(`/api/inscricoes/espera/${evento.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(saida.status).toBe(200);

    const deNovo = await request(app)
      .delete(`/api/inscricoes/espera/${evento.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deNovo.status).toBe(404);
  });

  it('não deve permitir marcar notificação de outro usuário', async () => {
    const dono = await criarUsuario();
    await criarUsuario(false, 'outro@teste.com');
    const notificacao = await prisma.notificacao.create({
      data: { usuarioId: dono.id, tipo: 'INSCRICAO_CONFIRMADA', titulo: 'Teste', mensagem: 'Teste' },
    });

    const token = await fazerLogin('outro@teste.com');

    const res = await request(app)
      .patch(`/api/notificacoes/${notificacao.id}/lida`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });
});

describe('Filtros e telas do Figma', () => {
  it('deve filtrar eventos lotados e com vagas', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    await eventoComVagas(categoria, local, organizador, 5, 0);

    const lotados = await request(app).get('/api/eventos?vagas=lotados');
    const comVagas = await request(app).get('/api/eventos?vagas=com_vagas');

    expect(lotados.body.total).toBe(1);
    expect(lotados.body.data[0].lotado).toBe(true);
    expect(comVagas.body.total).toBe(0);
  });

  it('deve buscar evento pelo nome do organizador', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    await criarEvento(categoria, local, organizador);

    const res = await request(app).get('/api/eventos?q=Organizador Teste');

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
  });

  it('deve mostrar o perfil público do organizador sem e-mail', async () => {
    const organizador = await criarUsuario(true);

    const res = await request(app).get(`/api/usuarios/${organizador.id}/perfil`);

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBeUndefined();
    expect(res.body.data.estatisticas.mediaAvaliacao).toBe(0);
  });

  it('deve retornar a agenda do local com o horário ocupado', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    const evento = await criarEvento(categoria, local, organizador);

    const data = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(evento.dataHora);

    const res = await request(app).get(`/api/locais/${local.id}/agenda?data=${data}`);

    expect(res.status).toBe(200);
    expect(res.body.data.ocupados).toHaveLength(1);
  });
});
