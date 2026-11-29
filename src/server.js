import 'dotenv/config';
import app from './app.js';
import { prisma } from './lib/services/prismaClient.js';

const PORT = process.env.PORT || 3001;

// Confere as variáveis obrigatórias antes de subir, com mensagem clara
const obrigatorias = ['DATABASE_URL', 'JWT_SECRET'];
const faltando = obrigatorias.filter((nome) => !process.env[nome]);

if (faltando.length > 0) {
  console.error(`❌ Faltam variáveis no .env: ${faltando.join(', ')}`);
  console.error('   Copie o .env.example para .env e preencha os valores.');
  process.exit(1);
}

// Testa a conexão com o banco para o erro aparecer na hora, e não só na primeira requisição
try {
  await prisma.$queryRaw`SELECT 1`;
} catch (error) {
  console.error('❌ Não foi possível conectar ao banco de dados.');
  console.error('   Confira a DATABASE_URL no .env e se o banco está ligado.');
  console.error(`   Detalhe: ${error.message.split('\n').filter(Boolean).pop()}`);
  process.exit(1);
}

const servidor = app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📚 Documentação da API: http://localhost:${PORT}/api-docs`);
});

// Ao desligar (Ctrl+C ou deploy), termina as requisições em andamento e fecha o banco
const desligar = (sinal) => {
  console.log(`\n${sinal} recebido. Encerrando o servidor...`);
  servidor.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', () => desligar('SIGINT'));
process.on('SIGTERM', () => desligar('SIGTERM'));
