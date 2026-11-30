# Guia de Instalação e Configuração - Esporte e Comunidade Backend

Tutorial completo para rodar este projeto do zero: clonagem, banco de dados Supabase, backend e verificações.

---

## 1. Pré-requisitos

Certifique-se de ter instalado em sua máquina:

| Ferramenta | Versão mínima | Comando para verificar |
|------------|---------------|------------------------|
| Node.js | 20.19+ | `node -v` |
| npm | 10+ | `npm -v` |
| Git | qualquer | `git --version` |

> ⚠️ O `package.json` declara `"node": ">=20.19"`. Use uma versão compatível.

---

## 2. Clonar o Repositório

```bash
git clone <URL-DO-REPOSITORIO>
cd Projeto-Esporte-e-comunidade-backs
```

---

## 3. Configurar o Banco de Dados no Supabase

Este projeto usa **PostgreSQL via Supabase**. O `pgAdmin` é apenas uma interface visual — você **não precisa instalá-lo**.

### 3.1 Opções de banco

Você tem duas escolhas:

**Opção A — Usar o banco existente (mais rápido, sem criar conta):**
Use as credenciais abaixo diretamente no `.env` (passo 3.2). O banco já está ativo no Supabase e tem o schema + dados de demonstração:

**Opção B — Criar seu próprio projeto Supabase (recomendado para produção):**
Acesse https://supabase.com, crie conta e um projeto novo, depois anote a connection string.

---

### 3.2 Criar o arquivo `.env`

Na raiz do projeto, crie o arquivo `.env` com o seguinte conteúdo:

**Se usar o banco existente (Opção A):**
```env
PORT=3001
NODE_ENV=development

# Conexão com PostgreSQL (Supabase existente - pooler)
DATABASE_URL="postgresql://postgres.crpnbayywurhplblnnfm:Sabor67JamalAurx@aws-2-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:Sabor67JamalAurx@db.crpnbayywurhplblnnfm.supabase.co:5432/postgres?sslmode=require"

# JWT
JWT_SECRET="sua-chave-secreta-super-segura-mudar-em-producao"
JWT_EXPIRES_IN="7d"

# Bcrypt
BCRYPT_SALT_ROUNDS=10

# Frontend
FRONTEND_URL="http://localhost:5173"

# Uploads
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880

# SSL (desenvolvimento local)
NODE_TLS_REJECT_UNAUTHORIZED=0
```

**Se criar seu próprio Supabase (Opção B):**
Substitua `SEU-PROJETO-REF` e `SUA-SENHA` pelos dados do seu projeto:
```env
DATABASE_URL="postgresql://postgres.SEU-PROJETO-REF:SUA-SENHA@aws-2-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:SUA-SENHA@db.SEU-PROJETO-REF.supabase.co:5432/postgres?sslmode=require"
```

> 💡 **Dica:** Se a conexão direta (porta 5432) der erro de DNS, use apenas o pooler (porta 6543) no `DATABASE_URL`.

---

---

## 5. Instalar Dependências e Configurar o Banco

### 5.1 Instalar dependências

```bash
npm install
```

> Isso também executa `prisma generate` automaticamente via `postinstall`.

### 5.2 Rodar migrations e seed

```bash
npm run db:setup
```

Este comando:
1. Aplica as migrations do Prisma (`prisma migrate deploy`)
2. Executa o seed (`prisma db seed`) que popula o banco com dados de demonstração

---

## 6. Iniciar o Servidor

```bash
npm run dev
```

O servidor inicia em:
- **API:** http://localhost:3001
- **Swagger:** http://localhost:3001/api-docs

---

## 7. Verificar se Tudo Está Funcionando

### 7.1 Testar o servidor

```bash
# Sem autenticação (públicos)
curl http://localhost:3001/api/categorias
curl http://localhost:3001/api/locais
curl http://localhost:3001/api/eventos

# Login (gera JWT)
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"lucas@esporte.com","senha":"senha123"}'

# Rotas protegidas (precisam do token)
curl -H "Authorization: Bearer SEU-TOKEN" http://localhost:3001/api/usuarios
```

### 7.2 Usuários de demonstração (criados pelo seed)

| Tipo | Email | Senha | Papel |
|------|-------|-------|-------|
| Organizador | `lucas@esporte.com` | `senha123` | ORGANIZADOR |
| Atleta (vôlei lotado) | `rodrigo@esporte.com` | `senha123` | PARTICIPANTE |
| Atleta (fila vôlei) | `mariana@esporte.com` | `senha123` | PARTICIPANTE |

### 7.3 Dados criados automaticamente pelo seed

| Tabela | Quantidade |
|--------|------------|
| categorias | 5 |
| locais | 3 |
| usuarios | 16 |
| eventos | 4 |
| inscricoes | várias |
| lista_espera | 3 (fila do vôlei) |
| avaliacoes | 2 |
| notificacoes | várias |

---

## 8. Inserir Mais Dados no Supabase (Seed)

O arquivo `prisma/seed.js` é idempotente: pode ser executado quantas vezes quiser — ele não duplica nem apaga dados existentes.

### 8.1 Rodar apenas o seed

```bash
npm run prisma:seed
```

### 8.2 Adicionar novos dados

Edite `prisma/seed.js` e adicione novos registros. Exemplo para adicionar uma categoria:

```javascript
await prisma.categoria.create({
  data: {
    nome: 'Tênis de Mesa',
    descricao: 'Pingue-pongue em quadra coberta.',
    cor: '#EF4444',
    icone: 'table-tennis',
    ativo: true,
  },
});
```

Depois rode novamente:

```bash
npm run prisma:seed
```

---

## 9. Verificar os Dados no Supabase (Interface Visual)

Se quiser visualizar as tabelas no navegador:

**Se você é o dono do projeto Supabase existente:**
1. Acesse https://supabase.com/dashboard
2. Faça login com a conta que criou o projeto
3. Selecione o projeto e vá em **Table Editor** (menu esquerdo)
4. Você verá todas as tabelas: `usuarios`, `categorias`, `locais`, `eventos`, `inscricoes`, `avaliacoes`, `lista_espera`, `notificacoes`, `reservas`

**Se você não tem acesso ao dashboard do projeto existente:**
Não precisa! Você pode verificar os dados apenas consumindo a API local:
```bash
curl http://localhost:3001/api/categorias
curl http://localhost:3001/api/eventos
```

Ou use o **pgAdmin** (opcional): conecte usando as credenciais do `.env` (host, porta 5432, usuário, senha).

---

## 10. Estrutura das Rotas da API

| Método | Rota | Descrição | Autenticação |
|--------|------|-----------|--------------|
| GET | `/api/categorias` | Listar modalidades esportivas | Não |
| GET | `/api/locais` | Listar quadras/locais | Não |
| GET | `/api/eventos` | Listar eventos | Não |
| POST | `/api/auth/login` | Login e geração de token JWT | Não |
| GET | `/api/usuarios` | Listar usuários | Sim (Bearer token) |
| POST | `/api/auth/register` | Cadastro de novo usuário | Não |
| GET | `/api/inscricoes` | Minhas inscrições | Sim |
| POST | `/api/inscricoes` | Inscrever em evento | Sim |
| DELETE | `/api/inscricoes/:id` | Cancelar inscrição | Sim |
| ... | ... | ... | ... |

Documentação completa interativa: http://localhost:3001/api-docs (Swagger)

---

## 11. Comandos Úteis

```bash
# Instalar dependências
npm install

# Gerar cliente Prisma
npm run prisma:generate

# Criar nova migration
npx prisma migrate dev --name sua-mudanca

# Aplicar migrations (produção)
npm run prisma:deploy

# Rodar apenas o seed
npm run prisma:seed

# Rodar migrations + seed
npm run db:setup

# Abrir Prisma Studio (interface visual local)
npm run prisma:studio

# Executar testes
npm test

# Iniciar servidor (produção)
npm start
```

---

## 12. Problemas Comuns

### ❌ Erro: "Can't reach database server"

**Causa:** O projeto Supabase pode estar pausado (plano gratuito pausa após inatividade).

**Solução:** Acesse o dashboard do Supabase, selecione o projeto e clique em **Resume project**.

### ❌ Erro: "self-signed certificate in certificate chain"

**Causa:** SSL do Supabase não é confiável localmente.

**Solução:** O arquivo `.env` já inclui `NODE_TLS_REJECT_UNAUTHORIZED=0` para desenvolvimento.

### ❌ Erro: "PrismaClient was instantiated without any options"

**Causa:** Prisma 7.x requer driver adapter para pooler (PgBouncer).

**Solução:** O `prismaClient.js` já está configurado com `PrismaPg` adapter. Não altere.

### ❌ Erro: "No matching version found for @prisma/adapter-pg"

**Causa:** Versão do Prisma no `package.json` não existe.

**Solução:** Use `@prisma/client` e `@prisma/adapter-pg` na versão `^7.10.1`.

---

## 13. Checklist Final

- [ ] `.env` criado com `DATABASE_URL` e `DIRECT_URL` do Supabase
- [ ] `npm install` executado com sucesso
- [ ] `npm run db:setup` executado (migrations + seed)
- [ ] `npm run dev` inicia sem erros
- [ ] `GET /api/categorias` retorna dados
- [ ] `POST /api/auth/login` retorna token JWT
- [ ] `GET /api/usuarios` (com token) retorna usuários
- [ ] Swagger acessível em `/api-docs`

Se todos os itens estiverem marcados, o banco e o backend estão 100% funcionais! 🎉

---

**Suporte:** abra uma issue no repositório ou consulte a documentação do Supabase em https://supabase.com/docs
