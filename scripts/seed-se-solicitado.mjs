// Executado automaticamente antes de "npm start" (script "prestart").
// Só popula o banco quando SEED_COMPLETAR=true (ex.: no Render, uma única vez). Depois desligue a variável.
// O seed é idempotente: não apaga nem duplica dados e preserva usuários e senhas existentes.
import { spawnSync } from 'node:child_process';

if (process.env.SEED_COMPLETAR !== 'true') process.exit(0);

console.log('[prestart] SEED_COMPLETAR=true: executando o seed (idempotente)...');
const resultado = spawnSync(process.execPath, ['prisma/seed.js'], { stdio: 'inherit', env: process.env });
console.log(`[prestart] seed terminou com código ${resultado.status}`);
// Não impede a API de subir mesmo se o seed falhar; o log mostra o erro.
process.exit(0);
