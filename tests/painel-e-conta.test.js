import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/lib/services/prismaClient.js';
import { limparBanco, criarUsuario, criarCategoria, criarLocal, criarEvento } from './setup.js';

beforeEach(async () => {
  await limparBanco();
});

async function fazerLogin(email, senha = 'senha123') {
  const res = await request(app).post('/api/auth/login').send({ email, senha });
  expect(res.status).toBe(200);
  return res.body.token;
}

// Cria um evento que já aconteceu (direto no banco, pois a API não aceita data passada)
async function eventoPassado(categoria, local, organizador, extras = {}) {
  return prisma.evento.create({
    data: {
      titulo: 'Evento Passado', descricao: 'Desc', dataHora: new Date(Date.now() - 2 * 3600000), duracaoMin: 60,
      vagasTotal: 10, vagasDisponiveis: 10, categoriaId: categoria.id, localId: local.id, organizadorId: organizador.id,
      ...extras,
    },
  });
}

describe('Dashboard do organizador', () => {
  it('deve calcular as estatísticas só com os eventos do organizador logado', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const dono = await criarUsuario(true);
    const outro = await criarUsuario(true, 'outro.organizador@teste.com');
    const atleta = await criarUsuario();

    const meu = await criarEvento(categoria, local, dono);
    await prisma.evento.create({
      data: {
        titulo: 'Evento de outro', descricao: 'Desc', dataHora: new Date(Date.now() + 10 * 86400000), duracaoMin: 60,
        vagasTotal: 5, vagasDisponiveis: 5, categoriaId: categoria.id, localId: local.id, organizadorId: outro.id,
      },
    });

    const tokenAtleta = await fazerLogin('usuario@teste.com');
    await request(app).post('/api/inscricoes').set('Authorization', `Bearer ${tokenAtleta}`).send({ eventoId: meu.id });

    const token = await fazerLogin('organizador@teste.com');
    const res = await request(app).get('/api/dashboard/estatisticas').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.totalEventos).toBe(1);
    expect(res.body.data.eventosAtivos).toBe(1);
    expect(res.body.data.inscritosConfirmados).toBe(1);
    expect(res.body.data.vagasAbertas).toBe(9);
    expect(atleta.id).toBeDefined();
  });

  it('deve listar os eventos mais populares do organizador', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const dono = await criarUsuario(true);
    await criarEvento(categoria, local, dono);

    const token = await fazerLogin('organizador@teste.com');
    const res = await request(app).get('/api/dashboard/eventos-populares').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('não deve deixar participante ver o dashboard', async () => {
    await criarUsuario();
    const token = await fazerLogin('usuario@teste.com');
    const res = await request(app).get('/api/dashboard/estatisticas').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});

describe('Conta do usuário logado (/auth/me e /auth/password)', () => {
  it('deve consultar e atualizar o próprio perfil', async () => {
    await criarUsuario();
    const token = await fazerLogin('usuario@teste.com');

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);

    const atualizado = await request(app).put('/api/auth/me').set('Authorization', `Bearer ${token}`)
      .send({ posicao: 'Goleiro', vinculo: 'MENSALISTA', bairro: 'Centro' });
    expect(atualizado.status).toBe(200);
    expect(atualizado.body.data.posicao).toBe('Goleiro');
    expect(atualizado.body.data.senha).toBeUndefined();
  });

  it('não deve aceitar papel nem campos desconhecidos no perfil', async () => {
    await criarUsuario();
    const token = await fazerLogin('usuario@teste.com');

    const res = await request(app).put('/api/auth/me').set('Authorization', `Bearer ${token}`)
      .send({ papel: 'ORGANIZADOR' });
    expect(res.status).toBe(400);
  });

  it('deve trocar a senha e só aceitar a nova no login', async () => {
    await criarUsuario();
    const token = await fazerLogin('usuario@teste.com');

    const errada = await request(app).put('/api/auth/password').set('Authorization', `Bearer ${token}`)
      .send({ senhaAtual: 'naoEhEssa1', novaSenha: 'novaSenha123' });
    expect(errada.status).toBe(401);

    const fraca = await request(app).put('/api/auth/password').set('Authorization', `Bearer ${token}`)
      .send({ senhaAtual: 'senha123', novaSenha: '123' });
    expect(fraca.status).toBe(400);

    const ok = await request(app).put('/api/auth/password').set('Authorization', `Bearer ${token}`)
      .send({ senhaAtual: 'senha123', novaSenha: 'novaSenha123' });
    expect(ok.status).toBe(200);

    const antiga = await request(app).post('/api/auth/login').send({ email: 'usuario@teste.com', senha: 'senha123' });
    expect(antiga.status).toBe(401);
    await fazerLogin('usuario@teste.com', 'novaSenha123');
  });
});

describe('Explorar, finalizar evento e perfil do atleta', () => {
  it('deve contar vagas abertas no resumo da tela Explorar', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    await criarEvento(categoria, local, organizador);

    const res = await request(app).get('/api/eventos/resumo');

    expect(res.status).toBe(200);
    expect(res.body.data.vagasAbertas).toBe(10);
  });

  it('deve finalizar evento que já começou e impedir finalizar de novo', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    const evento = await eventoPassado(categoria, local, organizador);
    const token = await fazerLogin('organizador@teste.com');

    const res = await request(app).patch(`/api/eventos/${evento.id}/finalizar`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('FINALIZADO');

    const deNovo = await request(app).patch(`/api/eventos/${evento.id}/finalizar`).set('Authorization', `Bearer ${token}`);
    expect(deNovo.status).toBe(400);
  });

  it('deve mostrar no perfil público do atleta as partidas jogadas', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    const atleta = await criarUsuario();
    const evento = await eventoPassado(categoria, local, organizador);
    await prisma.inscricao.create({
      data: { eventoId: evento.id, usuarioId: atleta.id, status: 'PRESENTE', checkinEm: new Date() },
    });

    const res = await request(app).get(`/api/usuarios/${atleta.id}/perfil`);

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBeUndefined();
    expect(res.body.data.estatisticas.partidasJogadas).toBe(1);
  });

  it('deve marcar uma notificação como lida', async () => {
    const atleta = await criarUsuario();
    const notificacao = await prisma.notificacao.create({
      data: { usuarioId: atleta.id, tipo: 'INSCRICAO_CONFIRMADA', titulo: 'Teste', mensagem: 'Teste' },
    });
    const token = await fazerLogin('usuario@teste.com');

    const res = await request(app).patch(`/api/notificacoes/${notificacao.id}/lida`).set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.lidaEm).not.toBeNull();
  });
});
