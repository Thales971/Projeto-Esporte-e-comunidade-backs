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

async function criarEventoEm(categoria, local, organizador, minutosAteInicio, extras = {}) {
  return prisma.evento.create({
    data: {
      titulo: 'Evento Extra',
      descricao: 'Desc',
      dataHora: new Date(Date.now() + minutosAteInicio * 60 * 1000),
      duracaoMin: 60,
      vagasTotal: 10,
      vagasDisponiveis: 10,
      categoriaId: categoria.id,
      localId: local.id,
      organizadorId: organizador.id,
      ...extras,
    },
  });
}

describe('Regras de agenda e prazos', () => {
  it('não deve inscrever o atleta em dois eventos no mesmo horário', async () => {
    const categoria = await criarCategoria();
    const local1 = await criarLocal();
    const local2 = await prisma.local.create({
      data: { nome: 'Outra Quadra', endereco: 'Rua B, 2', cidade: 'Valinhos', cep: '13270-000' },
    });
    const organizador = await criarUsuario(true);
    const evento1 = await criarEvento(categoria, local1, organizador);
    const evento2 = await criarEventoEm(categoria, local2, organizador, 0, {
      dataHora: new Date(evento1.dataHora.getTime() + 30 * 60 * 1000),
    });

    await criarUsuario();
    const token = await fazerLogin('usuario@teste.com');

    const primeira = await request(app)
      .post('/api/inscricoes')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventoId: evento1.id });
    expect(primeira.status).toBe(201);

    const segunda = await request(app)
      .post('/api/inscricoes')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventoId: evento2.id });
    expect(segunda.status).toBe(409);
  });

  it('não deve cancelar inscrição depois que o evento começou', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    const atleta = await criarUsuario();
    const evento = await criarEventoEm(categoria, local, organizador, -10);
    const inscricao = await prisma.inscricao.create({
      data: { eventoId: evento.id, usuarioId: atleta.id },
    });

    const token = await fazerLogin('usuario@teste.com');

    const res = await request(app)
      .patch(`/api/inscricoes/${inscricao.id}/cancelar`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
  });

  it('não deve fazer check-in antes da janela (1h antes do início)', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    const evento = await criarEvento(categoria, local, organizador); // daqui a 7 dias

    await criarUsuario();
    const tokenAtleta = await fazerLogin('usuario@teste.com');
    const tokenOrganizador = await fazerLogin('organizador@teste.com');

    const inscricao = await request(app)
      .post('/api/inscricoes')
      .set('Authorization', `Bearer ${tokenAtleta}`)
      .send({ eventoId: evento.id });

    const res = await request(app)
      .patch(`/api/inscricoes/${inscricao.body.data.id}/checkin`)
      .set('Authorization', `Bearer ${tokenOrganizador}`);

    expect(res.status).toBe(400);
  });

  it('não deve criar evento com mais vagas que a capacidade do local', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal(); // capacidade 20
    await criarUsuario(true);
    const token = await fazerLogin('organizador@teste.com');

    const futuro = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    const res = await request(app)
      .post('/api/eventos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: 'Evento Gigante',
        descricao: 'Muitas vagas',
        dataHora: futuro.toISOString(),
        vagasTotal: 50,
        categoriaId: categoria.id,
        localId: local.id,
      });

    expect(res.status).toBe(400);
  });
});

describe('Filtros e ordenação', () => {
  it('deve separar eventos futuros e passados', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    await criarEvento(categoria, local, organizador);
    await criarEventoEm(categoria, local, organizador, -3 * 24 * 60, { titulo: 'Evento Antigo' });

    const futuros = await request(app).get('/api/eventos?periodo=futuros');
    const passados = await request(app).get('/api/eventos?periodo=passados');

    expect(futuros.body.total).toBe(1);
    expect(passados.body.total).toBe(1);
    expect(passados.body.data[0].titulo).toBe('Evento Antigo');
  });

  it('deve filtrar por preço máximo e eventos gratuitos', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    await criarEvento(categoria, local, organizador); // preço 0
    await criarEventoEm(categoria, local, organizador, 3 * 24 * 60, { titulo: 'Evento Pago', preco: 50 });

    const gratuitos = await request(app).get('/api/eventos?gratuito=true');
    const ate30 = await request(app).get('/api/eventos?precoMax=30');
    const pagos = await request(app).get('/api/eventos?gratuito=false');

    expect(gratuitos.body.total).toBe(1);
    expect(ate30.body.total).toBe(1);
    expect(pagos.body.data[0].titulo).toBe('Evento Pago');
  });

  it('deve recusar intervalo de datas invertido e ordenação inválida', async () => {
    const invertido = await request(app).get('/api/eventos?dataInicio=2026-12-10&dataFim=2026-12-01');
    const ordem = await request(app).get('/api/eventos?ordenar=aleatorio');

    expect(invertido.status).toBe(400);
    expect(ordem.status).toBe(400);
  });

  it('deve ordenar eventos por vagas disponíveis', async () => {
    const categoria = await criarCategoria();
    const local = await criarLocal();
    const organizador = await criarUsuario(true);
    await criarEventoEm(categoria, local, organizador, 2 * 24 * 60, { titulo: 'Poucas Vagas', vagasDisponiveis: 1 });
    await criarEventoEm(categoria, local, organizador, 3 * 24 * 60, { titulo: 'Muitas Vagas', vagasDisponiveis: 9 });

    const res = await request(app).get('/api/eventos?ordenar=vagas');

    expect(res.body.data[0].titulo).toBe('Muitas Vagas');
  });
});

describe('Segurança e validação de entrada', () => {
  it('deve recusar senha fraca no cadastro', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Atleta Novo', email: 'novo@teste.com', senha: '12345678' });

    expect(res.status).toBe(400);
  });

  it('deve tratar e-mail com maiúsculas e espaços como a mesma conta', async () => {
    const cadastro = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Atleta Novo', email: '  Novo@Teste.com ', senha: 'senha123' });
    expect(cadastro.status).toBe(201);
    expect(cadastro.body.data.email).toBe('novo@teste.com');

    const duplicado = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Atleta Novo', email: 'NOVO@teste.com', senha: 'senha123' });
    expect(duplicado.status).toBe(409);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'NOVO@TESTE.COM', senha: 'senha123' });
    expect(login.status).toBe(200);
  });

  it('deve responder 400 para JSON mal formatado', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "x@x.com", ');

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('JSON inválido no corpo da requisição');
  });

  it('deve recusar token inválido', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer token-falso');

    expect(res.status).toBe(401);
  });

  it('nunca deve devolver a senha nas respostas', async () => {
    const usuario = await criarUsuario();
    const token = await fazerLogin('usuario@teste.com');

    const res = await request(app)
      .get(`/api/usuarios/${usuario.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.senha).toBeUndefined();

    const noBanco = await prisma.usuario.findUnique({ where: { id: usuario.id } });
    expect(noBanco.senha).not.toBe('senha123');
    expect(noBanco.senha.startsWith('$2')).toBe(true);
  });
});

describe('Caractere nulo na requisição', () => {
  it.each([
    '/api/eventos?q=%00',
    '/api/eventos?cidade=Campinas%00',
    '/api/eventos?bairro=%00Centro',
    '/api/locais?q=%00',
  ])('deve recusar %s com 400 (e não 500)', async (rota) => {
    const res = await request(app).get(rota);

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('deve recusar corpo JSON com caractere nulo com 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Nome\u0000Nulo', email: 'nulo@teste.com', senha: 'senha1234' });

    expect(res.status).toBe(400);
  });

  it('deve continuar aceitando buscas normais', async () => {
    const res = await request(app).get('/api/eventos?q=futsal&cidade=Campinas');

    expect(res.status).toBe(200);
  });
});
