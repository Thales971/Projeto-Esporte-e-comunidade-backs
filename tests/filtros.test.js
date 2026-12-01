import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/lib/services/prismaClient.js';
import { limparBanco, criarUsuario, criarCategoria, criarLocal, criarEvento } from './setup.js';

beforeEach(async () => {
  await limparBanco();
});

describe('Filtros extras', () => {
  it('eventos: categorias múltiplas, precoMin/precoMax, vagasMin e ordenação', async () => {
    const org = await criarUsuario(true);
    const futebol = await criarCategoria();
    const volei = await prisma.categoria.create({ data: { nome: 'Vôlei' } });
    const local = await criarLocal();
    const e1 = await criarEvento(futebol, local, org);
    const e2 = await criarEvento(volei, local, org, { minutosAteInicio: 8 * 24 * 60 });
    await prisma.evento.update({ where: { id: e1.id }, data: { preco: 10, vagasDisponiveis: 2 } });
    await prisma.evento.update({ where: { id: e2.id }, data: { preco: 40 } });

    const ambas = await request(app).get(`/api/eventos?categorias=${futebol.id},${volei.id}`);
    expect(ambas.body.total).toBe(2);

    const faixa = await request(app).get('/api/eventos?precoMin=20&precoMax=50');
    expect(faixa.body.data.map((e) => e.id)).toEqual([e2.id]);

    const vagas = await request(app).get('/api/eventos?vagasMin=5');
    expect(vagas.body.data.map((e) => e.id)).toEqual([e2.id]);

    const caros = await request(app).get('/api/eventos?ordenar=preco_desc');
    expect(caros.body.data[0].id).toBe(e2.id);

    const invalido = await request(app).get('/api/eventos?precoMin=50&precoMax=10');
    expect(invalido.status).toBe(400);

    const semana = await request(app).get('/api/eventos?periodo=semana');
    expect(semana.status).toBe(200);
  });

  it('locais: capacidadeMin, precoMax, comodidade e ordenação', async () => {
    await prisma.local.createMany({
      data: [
        { nome: 'A Quadra', endereco: 'Rua 1', cidade: 'Valinhos', cep: '13270-000', capacidade: 10, precoHora: 50, comodidades: ['Vestiário'] },
        { nome: 'B Arena', endereco: 'Rua 2', cidade: 'Valinhos', cep: '13270-000', capacidade: 40, precoHora: 200, comodidades: ['Churrasqueira'] },
      ],
    });

    const grandes = await request(app).get('/api/locais?capacidadeMin=20');
    expect(grandes.body.data.map((l) => l.nome)).toEqual(['B Arena']);

    const baratos = await request(app).get('/api/locais?precoMax=100');
    expect(baratos.body.data.map((l) => l.nome)).toEqual(['A Quadra']);

    const comodidade = await request(app).get(`/api/locais?comodidade=${encodeURIComponent('Vestiário')}`);
    expect(comodidade.body.data.map((l) => l.nome)).toEqual(['A Quadra']);

    const porCapacidade = await request(app).get('/api/locais?ordenar=capacidade');
    expect(porCapacidade.body.data[0].nome).toBe('B Arena');
  });
});
