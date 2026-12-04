import request from 'supertest';
import app from '../src/app.js';

// Pergunta do navegador antes de um POST vindo de outro site (preflight)
const preflight = (origem) => request(app)
  .options('/api/auth/login')
  .set('Origin', origem)
  .set('Access-Control-Request-Method', 'POST')
  .set('Access-Control-Request-Headers', 'content-type,authorization');

describe('CORS: quais sites podem chamar a API', () => {
  it.each([
    'https://front-esporte-comunidade.vercel.app',
    'https://esporte-comunidade-front.onrender.com',
    'https://front-esporte-comunidade-git-main-vitorfnunes6-7882.vercel.app',
    'http://localhost:5173',
  ])('deve liberar %s', async (origem) => {
    const res = await preflight(origem);

    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe(origem);
    expect(res.headers['access-control-allow-headers']).toContain('Authorization');
  });

  it.each([
    'https://site-qualquer.com',
    'https://front-esporte-comunidade-copia.vercel.app',
    'https://front-esporte-comunidade-git-main-outro-time.vercel.app',
  ])('não deve liberar %s', async (origem) => {
    const res = await preflight(origem);

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('deve liberar uma requisição GET real vinda da Vercel', async () => {
    const res = await request(app)
      .get('/health')
      .set('Origin', 'https://front-esporte-comunidade.vercel.app');

    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('https://front-esporte-comunidade.vercel.app');
  });
});
