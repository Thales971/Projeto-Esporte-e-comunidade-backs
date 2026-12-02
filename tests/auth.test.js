
import request from 'supertest';
import app from '../src/app.js';
import { limparBanco, criarUsuario } from './setup.js';

beforeEach(async () => {
  await limparBanco();
});

describe('Auth', () => {
  it('deve cadastrar usuário com sucesso', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        nome: 'Teste',
        email: 'teste@teste.com',
        senha: 'senha123',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.id).toBeDefined();
    expect(res.body.data.email).toBe('teste@teste.com');
    expect(res.body.data.papel).toBe('PARTICIPANTE');
  });

  it('não deve permitir cadastrar uma conta como organizador', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        nome: 'Organizador Teste',
        email: 'organizador@teste.com',
        senha: 'senha123',
        papel: 'ORGANIZADOR',
      });

    expect(res.status).toBe(400);
  });

  it('não deve cadastrar email duplicado', async () => {
    await criarUsuario();

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        nome: 'Teste 2',
        email: 'usuario@teste.com',
        senha: 'senha123',
      });

    expect(res.status).toBe(409);
  });

  it('deve fazer login e retornar token', async () => {
    await criarUsuario();

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'usuario@teste.com',
        senha: 'senha123',
      });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('não deve fazer login com senha errada', async () => {
    await criarUsuario();

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'usuario@teste.com',
        senha: 'senhaerrada',
      });

    expect(res.status).toBe(401);
  });

  describe('login com telefone', () => {
    const cadastrar = (telefone, email = 'fone@teste.com') =>
      request(app).post('/api/auth/register').send({ nome: 'Com Telefone', email, senha: 'senha123', telefone });

    it('deve entrar com telefone e senha (cadastro com máscara)', async () => {
      expect((await cadastrar('(11) 99999-0001')).status).toBe(201);

      const res = await request(app).post('/api/auth/login').send({ telefone: '11999990001', senha: 'senha123' });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.usuario.email).toBe('fone@teste.com');
    });

    it('deve aceitar o telefone com máscara no login', async () => {
      await cadastrar('11999990001');

      const res = await request(app).post('/api/auth/login').send({ telefone: '(11) 99999-0001', senha: 'senha123' });

      expect(res.status).toBe(200);
    });

    it('não deve entrar com telefone e senha errada ou telefone desconhecido', async () => {
      await cadastrar('11999990001');

      const errada = await request(app).post('/api/auth/login').send({ telefone: '11999990001', senha: 'errada123' });
      const desconhecido = await request(app).post('/api/auth/login').send({ telefone: '11999990009', senha: 'senha123' });

      expect(errada.status).toBe(401);
      expect(desconhecido.status).toBe(401);
    });

    it('deve exigir e-mail ou telefone no login', async () => {
      const res = await request(app).post('/api/auth/login').send({ senha: 'senha123' });

      expect(res.status).toBe(400);
    });

    it('não deve cadastrar dois usuários com o mesmo telefone', async () => {
      await cadastrar('11999990001');

      const res = await cadastrar('(11) 99999-0001', 'outro@teste.com');

      expect(res.status).toBe(409);
      expect(res.body.error).toBe('Telefone já cadastrado');
    });
  });
});
