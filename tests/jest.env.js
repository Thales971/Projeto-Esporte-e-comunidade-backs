import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

// Os testes apagam todas as tabelas antes de cada caso (limparBanco).
// Por isso eles SÓ rodam com um banco próprio, configurado no arquivo .env.test.
// Nunca use aqui o mesmo banco do .env (desenvolvimento) ou do deploy.
const arquivo = path.resolve(process.cwd(), '.env.test');

if (!fs.existsSync(arquivo)) {
  throw new Error(
    'Arquivo .env.test não encontrado. Copie o .env.test.example para .env.test ' +
    'e coloque a URL de um banco SÓ para testes.'
  );
}

dotenv.config({ path: arquivo, override: true, quiet: true });
process.env.NODE_ENV = 'test';
