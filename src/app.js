import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import 'dotenv/config';

import authRoutes from './routes/authRoutes.js';
import usuarioRoutes from './routes/usuarioRoutes.js';
import categoriaRoutes from './routes/categoriaRoutes.js';
import localRoutes from './routes/localRoutes.js';
import eventoRoutes from './routes/eventoRoutes.js';
import inscricaoRoutes from './routes/inscricaoRoutes.js';
import reservaRoutes from './routes/reservaRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import avaliacaoRoutes from './routes/avaliacaoRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import notificacaoRoutes from './routes/notificacaoRoutes.js';
import { errorHandler } from './lib/middlewares/errorHandler.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger/swagger.js';

const app = express();

// Necessário no Render/Supabase (proxy) para o limite de login enxergar o IP real
app.set('trust proxy', 1);

// FRONTEND_URL aceita várias origens separadas por vírgula (ex.: produção + preview)
const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    // Front publicado no Render e na Vercel (fixos no código para não depender só da variável)
    'https://esporte-comunidade-front.onrender.com',
    'https://front-esporte-comunidade.vercel.app',
    // Prévias da Vercel geradas a cada PR/branch (só as do time do projeto)
    /^https:\/\/front-esporte-comunidade-[a-z0-9-]+-vitorfnunes6-7882\.vercel\.app$/,
    ...(process.env.FRONTEND_URL || '').split(',').map((url) => url.trim().replace(/\/$/, '')),
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
// Permite que o front (outro domínio) exiba respostas/imagens servidas pela API
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(express.json({ limit: '100kb' }));

// O caractere nulo (%00 na URL ou \u0000 no JSON) não é aceito pelo Postgres e virava erro 500:
// recusa logo com 400, em todas as rotas
app.use((req, res, next) => {
    const naUrl = req.originalUrl.includes('%00');
    const noCorpo = req.body !== undefined && JSON.stringify(req.body).includes('\\u0000');
    if (naUrl || noCorpo) {
        return res.status(400).json({ error: 'A requisição tem um caractere inválido' });
    }
    return next();
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (req, res) => res.json({ message: 'API online', docs: '/api-docs' }));
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/locais', localRoutes);
app.use('/api/eventos', eventoRoutes);
app.use('/api/inscricoes', inscricaoRoutes);
app.use('/api/reservas', reservaRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/avaliacoes', avaliacaoRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notificacoes', notificacaoRoutes);

app.use((req, res) => res.status(404).json({ error: 'Rota não encontrada' }));
app.use(errorHandler);

export default app;
