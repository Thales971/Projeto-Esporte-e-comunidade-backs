import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/lib/services/prismaClient.js';
import { limparBanco, criarUsuario, criarCategoria, criarLocal } from './setup.js';

beforeEach(async () => {
  await limparBanco();
});

const login = async (email) => (await request(app).post('/api/auth/login').send({ email, senha: 'senha123' })).body.token;

describe('Restrições do banco', () => {
  it('o banco recusa duas reservas ativas sobrepostas na mesma quadra', async () => {
    const local = await criarLocal();
    const u = await criarUsuario();
    const inicio = new Date(Date.now() + 2 * 86400000);
    const fim = new Date(inicio.getTime() + 2 * 3600000);
    const dados = { localId: local.id, usuarioId: u.id, dataHoraInicio: inicio, dataHoraFim: fim, valorTotal: 10 };
    await prisma.reserva.create({ data: dados });
    await expect(prisma.reserva.create({ data: dados })).rejects.toThrow();
    // reserva cancelada não bloqueia o horário
    await prisma.reserva.updateMany({ where: { localId: local.id }, data: { status: 'CANCELADA' } });
    await expect(prisma.reserva.create({ data: dados })).resolves.toBeTruthy();
  });

  it('o banco recusa cor de categoria fora do formato hexadecimal e a API responde 400', async () => {
    await expect(prisma.categoria.create({ data: { nome: 'Cor ruim', cor: 'azul' } })).rejects.toThrow();
    const org = await criarUsuario(true);
    const token = await login(org.email);
    const res = await request(app).post('/api/categorias').set('Authorization', `Bearer ${token}`).send({ nome: 'Categoria Nova', cor: 'azul' });
    expect(res.status).toBe(400);
  });

  it('atualizadoEm é renovado automaticamente em updates', async () => {
    const cat = await criarCategoria();
    const antes = cat.atualizadoEm.getTime();
    await new Promise((r) => setTimeout(r, 20));
    const depois = await prisma.categoria.update({ where: { id: cat.id }, data: { descricao: 'nova descrição' } });
    expect(depois.atualizadoEm.getTime()).toBeGreaterThan(antes);
  });
});

describe('Upload de imagem de categoria', () => {
  it('exige token, papel de organizador e categoria existente', async () => {
    const cat = await criarCategoria();
    const part = await criarUsuario();
    const org = await criarUsuario(true);
    expect((await request(app).post(`/api/uploads/categorias/${cat.id}`)).status).toBe(401);
    const tPart = await login(part.email);
    expect((await request(app).post(`/api/uploads/categorias/${cat.id}`).set('Authorization', `Bearer ${tPart}`)).status).toBe(403);
    const tOrg = await login(org.email);
    expect((await request(app).post('/api/uploads/categorias/999999').set('Authorization', `Bearer ${tOrg}`).attach('imagem', Buffer.from('x'), { filename: 'a.png', contentType: 'image/png' })).status).toBe(404);
  });
});
