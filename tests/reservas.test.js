import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/lib/services/prismaClient.js';
import { limparBanco, criarUsuario, criarLocal, criarCategoria } from './setup.js';

beforeEach(async () => {
  await limparBanco();
});

const login = async (email) => (await request(app).post('/api/auth/login').send({ email, senha: 'senha123' })).body.token;

const horario = (diasAFrente, hora, duracaoHoras = 2) => {
  const inicio = new Date(Date.now() + diasAFrente * 86400000);
  inicio.setUTCHours(hora, 0, 0, 0);
  const fim = new Date(inicio.getTime() + duracaoHoras * 3600000);
  return { dataHoraInicio: inicio.toISOString(), dataHoraFim: fim.toISOString() };
};

describe('Reservas', () => {
  it('deve criar reserva e calcular o valor pelo preço/hora do local', async () => {
    await criarUsuario();
    const local = await criarLocal();
    await prisma.local.update({ where: { id: local.id }, data: { precoHora: 100 } });
    const token = await login('usuario@teste.com');

    const res = await request(app).post('/api/reservas').set('Authorization', `Bearer ${token}`)
      .send({ localId: local.id, ...horario(5, 14) });

    expect(res.status).toBe(201);
    expect(Number(res.body.data.valorTotal)).toBe(200);
  });

  it('não deve permitir duas reservas no mesmo horário', async () => {
    await criarUsuario();
    await criarUsuario(false, 'usuario2@teste.com');
    const local = await criarLocal();
    const t1 = await login('usuario@teste.com');
    const t2 = await login('usuario2@teste.com');
    const h = horario(5, 14);

    await request(app).post('/api/reservas').set('Authorization', `Bearer ${t1}`).send({ localId: local.id, ...h });
    const res = await request(app).post('/api/reservas').set('Authorization', `Bearer ${t2}`).send({ localId: local.id, ...h });

    expect(res.status).toBe(409);
  });

  it('deve rejeitar fim antes do início e datas passadas', async () => {
    await criarUsuario();
    const local = await criarLocal();
    const token = await login('usuario@teste.com');
    const h = horario(5, 14);

    const invertido = await request(app).post('/api/reservas').set('Authorization', `Bearer ${token}`)
      .send({ localId: local.id, dataHoraInicio: h.dataHoraFim, dataHoraFim: h.dataHoraInicio });
    expect(invertido.status).toBe(400);

    const passado = await request(app).post('/api/reservas').set('Authorization', `Bearer ${token}`)
      .send({ localId: local.id, ...horario(-3, 14) });
    expect(passado.status).toBe(400);
  });

  it('deve listar só as próprias reservas, com filtro de status, e cancelar', async () => {
    await criarUsuario();
    await criarUsuario(false, 'usuario2@teste.com');
    const local = await criarLocal();
    const t1 = await login('usuario@teste.com');
    const t2 = await login('usuario2@teste.com');

    const criada = await request(app).post('/api/reservas').set('Authorization', `Bearer ${t1}`).send({ localId: local.id, ...horario(6, 10) });

    const outro = await request(app).patch(`/api/reservas/${criada.body.data.id}/cancelar`).set('Authorization', `Bearer ${t2}`);
    expect(outro.status).toBe(403);

    const cancelada = await request(app).patch(`/api/reservas/${criada.body.data.id}/cancelar`).set('Authorization', `Bearer ${t1}`);
    expect(cancelada.status).toBe(200);
    expect(cancelada.body.data.status).toBe('CANCELADA');

    const filtradas = await request(app).get('/api/reservas/minhas?status=CANCELADA').set('Authorization', `Bearer ${t1}`);
    expect(filtradas.status).toBe(200);
    expect(filtradas.body.data).toHaveLength(1);

    const doOutro = await request(app).get('/api/reservas/minhas').set('Authorization', `Bearer ${t2}`);
    expect(doOutro.body.data).toHaveLength(0);
  });

  it('deve exigir autenticação', async () => {
    const res = await request(app).get('/api/reservas/minhas');
    expect(res.status).toBe(401);
  });

  it('deve mostrar a reserva como horário ocupado na agenda do local', async () => {
    await criarUsuario();
    const local = await criarLocal();
    const token = await login('usuario@teste.com');
    const h = horario(5, 14);

    const reserva = await request(app).post('/api/reservas').set('Authorization', `Bearer ${token}`)
      .send({ localId: local.id, ...h });
    expect(reserva.status).toBe(201);

    const data = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(h.dataHoraInicio));
    const agenda = await request(app).get(`/api/locais/${local.id}/agenda?data=${data}`);

    expect(agenda.status).toBe(200);
    expect(agenda.body.data.ocupados).toHaveLength(1);
    expect(agenda.body.data.ocupados[0].tipo).toBe('RESERVA');
    expect(new Date(agenda.body.data.ocupados[0].fimEm).toISOString()).toBe(h.dataHoraFim);
  });

  it('não deve criar evento em cima de uma reserva da quadra', async () => {
    await criarUsuario();
    await criarUsuario(true);
    const local = await criarLocal();
    const categoria = await criarCategoria();
    const tokenAtleta = await login('usuario@teste.com');
    const tokenOrganizador = await login('organizador@teste.com');
    const h = horario(5, 14);

    await request(app).post('/api/reservas').set('Authorization', `Bearer ${tokenAtleta}`)
      .send({ localId: local.id, ...h });

    const meiaHoraDepois = new Date(new Date(h.dataHoraInicio).getTime() + 30 * 60000);
    const res = await request(app).post('/api/eventos').set('Authorization', `Bearer ${tokenOrganizador}`)
      .send({
        titulo: 'Evento em cima da reserva',
        descricao: 'Não pode',
        dataHora: meiaHoraDepois.toISOString(),
        duracaoMin: 60,
        vagasTotal: 10,
        categoriaId: categoria.id,
        localId: local.id,
      });

    expect(res.status).toBe(409);
  });

  it('reserva e evento no mesmo horário enviados ao mesmo tempo: só um é aceito', async () => {
    await criarUsuario();
    await criarUsuario(true);
    const local = await criarLocal();
    const categoria = await criarCategoria();
    const tokenAtleta = await login('usuario@teste.com');
    const tokenOrganizador = await login('organizador@teste.com');
    const h = horario(6, 10);

    const [reserva, evento] = await Promise.all([
      request(app).post('/api/reservas').set('Authorization', `Bearer ${tokenAtleta}`)
        .send({ localId: local.id, ...h }),
      request(app).post('/api/eventos').set('Authorization', `Bearer ${tokenOrganizador}`)
        .send({
          titulo: 'Evento concorrente',
          descricao: 'Mesmo horário da reserva',
          dataHora: h.dataHoraInicio,
          duracaoMin: 60,
          vagasTotal: 10,
          categoriaId: categoria.id,
          localId: local.id,
        }),
    ]);

    expect([reserva.status, evento.status].sort()).toEqual([201, 409]);
  });
});
