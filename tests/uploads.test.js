import request from 'supertest';
import app from '../src/app.js';
import { limparBanco, criarUsuario, criarCategoria, criarLocal, criarEvento } from './setup.js';

// Estes testes cobrem as validações do upload (sem enviar nada ao Supabase Storage).
beforeEach(async () => {
  await limparBanco();
});

const login = async (email) => (await request(app).post('/api/auth/login').send({ email, senha: 'senha123' })).body.token;
const PNG_1PX = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

describe('Uploads de imagem', () => {
  it('deve exigir token', async () => {
    const res = await request(app).post('/api/uploads/perfil').attach('imagem', PNG_1PX, 'foto.png');
    expect(res.status).toBe(401);
  });

  it('deve recusar requisição sem arquivo', async () => {
    await criarUsuario();
    const token = await login('usuario@teste.com');
    const res = await request(app).post('/api/uploads/perfil').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });

  it('deve recusar arquivo que não é imagem', async () => {
    await criarUsuario();
    const token = await login('usuario@teste.com');
    const res = await request(app).post('/api/uploads/perfil').set('Authorization', `Bearer ${token}`)
      .attach('imagem', Buffer.from('texto'), { filename: 'nota.txt', contentType: 'text/plain' });
    expect(res.status).toBe(400);
  });

  it('participante não pode enviar imagem de evento', async () => {
    await criarUsuario();
    const token = await login('usuario@teste.com');
    const res = await request(app).post('/api/uploads/eventos/1').set('Authorization', `Bearer ${token}`).attach('imagem', PNG_1PX, 'foto.png');
    expect(res.status).toBe(403);
  });

  it('organizador que não é dono do evento recebe 403', async () => {
    const dono = await criarUsuario(true);
    await criarUsuario(true, 'outro.org@teste.com');
    const evento = await criarEvento(await criarCategoria(), await criarLocal(), dono);
    const token = await login('outro.org@teste.com');
    const res = await request(app).post(`/api/uploads/eventos/${evento.id}`).set('Authorization', `Bearer ${token}`).attach('imagem', PNG_1PX, 'foto.png');
    expect(res.status).toBe(403);
  });

  it('evento inexistente retorna 404', async () => {
    await criarUsuario(true);
    const token = await login('organizador@teste.com');
    const res = await request(app).post('/api/uploads/eventos/99999').set('Authorization', `Bearer ${token}`).attach('imagem', PNG_1PX, 'foto.png');
    expect(res.status).toBe(404);
  });
});
