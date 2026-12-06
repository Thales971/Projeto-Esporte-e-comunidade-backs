# 🏀 Esporte e Comunidade - Back-end

API REST completa para plataforma de eventos esportivos e comunitários, desenvolvida para o **Desafio Tech 2026 - SENAI Valinhos**.

## 📋 Sobre o Projeto

Sistema que resolve a dificuldade de organizadores em reunir participantes e reservar atividades esportivas. Permite criar eventos, gerenciar inscrições com controle de vagas, lista de espera, check-in e avaliações.

O sistema trabalha com dois tipos de usuários:

- **ORGANIZADOR:** cadastra categorias (modalidades) e locais, cria eventos e gerencia apenas os **próprios** eventos: edita, cancela, faz check-in, vê inscritos e a lista de espera (RN04).
- **PARTICIPANTE:** pode consultar eventos, realizar inscrições, cancelar suas próprias inscrições e avaliar eventos após confirmar presença.

## 🔗 No ar

| O quê | Endereço |
|---|---|
| Front (Vercel) | https://front-esporte-comunidade.vercel.app |
| API (Render) | https://esporte-comunidade-api.onrender.com/api |
| Swagger | https://esporte-comunidade-api.onrender.com/api-docs |
| Health check | https://esporte-comunidade-api.onrender.com/health |
| Front (repositório) | https://github.com/nunezada08/front-esporte-comunidade |

## 🛠️ Tecnologias

- **Node.js** + **Express 5.x** (ESM)
- **Prisma ORM** + **PostgreSQL**
- **JWT** + **bcryptjs** (autenticação e senhas com hash)
- **Zod** (validação de entrada)
- **Swagger/OpenAPI** (documentação automática)
- **Multer + Sharp** (upload de imagens)
- **Jest + Supertest** (testes de API)
- **Helmet + CORS** (segurança)

## 📁 Estrutura

```text
backend/
├── prisma/
│   ├── schema.prisma          # 9 tabelas: usuarios, categorias, locais, eventos, inscricoes, lista_espera, avaliacoes, notificacoes, reservas
│   ├── migrations/            # Scripts SQL de criação (tabelas, chaves e restrições CHECK)
│   └── seed.js                # Dados fictícios para demonstração
├── src/
│   ├── lib/
│   │   ├── services/prismaClient.js
│   │   ├── middlewares/       # auth, role, validate, errorHandler
│   │   └── helpers/           # erros (criarErro/tratarErro), pagination, datas (fuso de Brasília)
│   ├── models/                # Regras de negócio e acesso ao banco (uma classe por entidade)
│   ├── controllers/           # Recebem a requisição, validam (Zod) e chamam o model
│   ├── routes/                # Rotas REST organizadas
│   ├── swagger/               # Configuração OpenAPI
│   ├── app.js                 # Express app
│   └── server.js              # Inicialização do servidor
├── tests/                     # Testes de API (Jest + Supertest)
├── docs/                      # Documentação técnica
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Instalação Local

### Pré-requisitos

- Node.js 20.19+ (recomendado: Node.js 22.12+)
- PostgreSQL
- npm ou yarn

### 1. Clone e instale

```bash
git clone https://github.com/Thales971/Projeto-Esporte-e-comunidade-backs.git
cd Projeto-Esporte-e-comunidade-backs
npm install
```

### 2. Configure o ambiente

```bash
cp .env.example .env
# Edite o .env com suas credenciais do PostgreSQL
```

### 3. Banco de dados

O `npm install` já gera o Prisma Client automaticamente. Com o `.env` preenchido, um comando cria as tabelas e os dados fictícios:

```bash
npm run db:setup   # = prisma migrate deploy + prisma db seed
```

Se faltar alguma variável no `.env` ou o banco estiver inacessível, o `npm start` mostra o motivo e não sobe.

### 4. Executar

```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

Servidor: `http://localhost:3001`

Documentação: `http://localhost:3001/api-docs`

## 🔐 Credenciais de Demonstração (seed)

Todos os usuários fictícios usam a senha `senha123`.

Contas fáceis para o grupo testar (senha `123456`). O login aceita **e-mail ou telefone** (`{ "email": ... }` ou `{ "telefone": ... }`):

| E-mail | Telefone | Papel |
|--------|----------|-------|
| atleta@teste.com | 11999990001 | PARTICIPANTE |
| organizador@teste.com | 11999990002 | ORGANIZADOR |

| Usuário | E-mail | Papel | Para demonstrar |
|---------|--------|-------|-----------------|
| Lucas Mendes | lucas@esporte.com | ORGANIZADOR | Painel, participantes, check-in, cancelar evento |
| Rodrigo Silva | rodrigo@esporte.com | PARTICIPANTE | Inscrito no vôlei lotado (cancele para promover a fila) |
| Mariana Costa | mariana@esporte.com | PARTICIPANTE | 1ª da fila do vôlei (recebe a notificação) |

O seed cria uma base completa e realista (pt-BR, região de Campinas/Valinhos/Vinhedo): 15 modalidades, 17 locais, 44 usuários (4 organizadores e 40 atletas), 50 eventos (ativos, lotados com fila, finalizados e cancelados), ~420 inscrições com check-ins, avaliações, reservas e notificações, todos com imagem (fotos de licença livre e avatares ilustrados no Supabase Storage). Os usuários e senhas originais são preservados e o seed é idempotente (pode rodar várias vezes sem duplicar). Para popular o banco de um deploy uma única vez, defina `SEED_COMPLETAR=true` (o script `prestart` roda o seed antes de `npm start`) e depois volte para `false`.

**Importante:** o cadastro público cria contas com o papel `PARTICIPANTE`. Contas de `ORGANIZADOR` são criadas por um processo controlado, como o seed.

## 🧪 Testes

Os testes **apagam todas as tabelas** antes de cada caso, por isso usam um banco separado:

1. Crie um banco vazio só para testes (ex.: `esporte_comunidade_test` ou um segundo projeto no Supabase).
2. Copie `.env.test.example` para `.env.test` e coloque a URL desse banco.
3. Crie as tabelas nele e rode os testes:

```bash
npm run test:preparar   # aplica as migrations no banco de teste
npm test                # roda todos os testes (um arquivo por vez)
npm run test:watch      # modo watch
```

Sem o `.env.test` os testes não rodam, e o `limparBanco()` se recusa a apagar qualquer banco que não seja o de teste.

## 📊 Endpoints Principais

Todas as rotas protegidas exigem autenticação JWT (`Authorization: Bearer <token>`), exceto as marcadas como públicas.

### Autenticação

- `POST /api/auth/register` - Cadastro público de participante (atleta)
- `POST /api/auth/login` - Login (retorna JWT)
- `GET /api/auth/me` - Consultar o usuário autenticado
- `PUT /api/auth/me` - Atualizar o próprio perfil (nome, telefone, foto, bio, bairro, posição, vínculo)
- `PUT /api/auth/password` - Alterar senha

### Usuários

- `GET /api/usuarios` - Listar usuários (organizador) — filtros: `papel`, `vinculo`, `bairro`, `posicao`, `q`, `ordenar` (`nome` | `recentes`)
- `GET /api/usuarios/:id/perfil` - **Público.** Perfil do atleta ou organizador (sem e-mail/telefone), com estatísticas, média de avaliações e histórico
- `GET /api/usuarios/:id` - Consultar usuário (próprio usuário ou organizador)
- `PUT /api/usuarios/:id` - Atualizar usuário (somente a própria conta)
- `DELETE /api/usuarios/:id` - Excluir usuário (somente a própria conta)

### Eventos (atividades/partidas)

- `GET /api/eventos` - **Público.** Listar eventos. Filtros: `q` (título, descrição, organizador ou local), `categoria`, `categorias` (vários: `1,3,5`), `local`, `organizador`, `bairro`, `cidade`, `data` (AAAA-MM-DD), `vagas` (`com_vagas` | `lotados`), `vagasMin`, `nivel`, `genero`, `status`, `periodo` (`futuros` | `passados` | `hoje` | `semana`), `dataInicio`/`dataFim`, `precoMin`/`precoMax`, `gratuito`, `ordenar` (`data` | `recentes` | `vagas` | `preco` | `preco_desc` | `populares` | `titulo`), `page`, `limit`. Cada evento traz `vagasOcupadas`, `lotado`, `naListaEspera` e `fimEm`
- `GET /api/eventos/resumo` - **Público.** Atividades hoje e vagas abertas (topo da tela "Explorar")
- `GET /api/eventos/:id` - **Público.** Detalhes de um evento
- `GET /api/eventos/minhas` - Eventos do organizador logado
- `POST /api/eventos` - Criar evento (organizador)
- `PUT /api/eventos/:id` - Atualizar evento (somente o organizador dono, e só se estiver ATIVO)
- `PATCH /api/eventos/:id/cancelar` - Cancelar evento (dono): cancela inscrições, esvazia a fila e notifica os atletas. Body opcional: `{ "motivo": "..." }`
- `PATCH /api/eventos/:id/finalizar` - Finalizar evento que já começou (dono)
- `DELETE /api/eventos/:id` - Excluir evento sem inscrições ativas (dono)

### Categorias (modalidades)

- `GET /api/categorias` - **Público.** Listar categorias — filtros: `ativo`, `q`
- `GET /api/categorias/:id` - **Público.** Consultar categoria
- `POST /api/categorias` - Criar categoria (organizador)
- `PUT /api/categorias/:id` - Atualizar categoria (organizador)
- `DELETE /api/categorias/:id` - Excluir categoria (organizador)

### Locais (quadras e espaços)

- `GET /api/locais` - **Público.** Listar locais — filtros: `ativo`, `tipo`, `cidade`, `bairro`, `q`, `capacidadeMin`, `precoMax`, `comodidade`, `ordenar` (`nome` | `preco` | `capacidade` | `recentes`)
- `GET /api/locais/:id` - **Público.** Consultar local (bairro, comodidades, foto, preço/hora)
- `GET /api/locais/:id/agenda?data=AAAA-MM-DD` - **Público.** Horários ocupados no dia (o restante é horário livre)
- `POST /api/locais` - Criar local (organizador)
- `PUT /api/locais/:id` - Atualizar local (organizador)
- `DELETE /api/locais/:id` - Excluir local (organizador)

### Inscrições e lista de espera

- `POST /api/inscricoes` - Inscrever-se (atleta). Retorna `201` com vaga ou `202` se entrou na lista de espera
- `GET /api/inscricoes/minhas` - Minhas inscrições — filtros: `status` (`CONFIRMADO` | `PRESENTE` | `CANCELADO`) e `periodo` (`proximas` | `passadas`)
- `GET /api/inscricoes/minhas/espera` - Filas de espera em que estou
- `DELETE /api/inscricoes/espera/:eventoId` - Sair da lista de espera
- `GET /api/inscricoes/evento/:id` - Participantes do evento + resumo (confirmados, presentes, cancelados, na fila) — organizador dono
- `GET /api/inscricoes/evento/:id/espera` - Lista de espera do evento com posições — organizador dono
- `PATCH /api/inscricoes/:id/cancelar` - Cancelar inscrição (titular ou organizador dono); promove o 1º da fila
- `PATCH /api/inscricoes/:id/checkin` - Marcar presença (organizador dono, de 1h antes do início até o fim do evento)

### Notificações

- `GET /api/notificacoes` - Minhas notificações (`?naoLidas=true`), com o total de não lidas
- `PATCH /api/notificacoes/:id/lida` - Marcar uma como lida
- `PATCH /api/notificacoes/lidas` - Marcar todas como lidas

### Avaliações

- `POST /api/avaliacoes` - Avaliar evento (apenas quem esteve presente)
- `GET /api/avaliacoes/evento/:id` - **Público.** Avaliações do evento (paginadas) com a média — filtros: `nota`, `ordenar` (`recentes` | `melhores` | `piores`)
- `GET /api/avaliacoes/:id` - **Público.** Consultar avaliação
- `PUT /api/avaliacoes/:id` - Atualizar avaliação (somente o autor)
- `DELETE /api/avaliacoes/:id` - Excluir avaliação (autor ou organizador dono do evento)

### Reservas de quadra

- `POST /api/reservas` - Reservar um local (`localId`, `dataHoraInicio`, `dataHoraFim`); valor calculado pelo preço/hora; bloqueia choque com reservas e eventos
- `GET /api/reservas/minhas` - Minhas reservas — filtros: `status` (`PENDENTE` | `CONFIRMADA` | `CANCELADA`), `periodo` (`proximas` | `passadas`)
- `PATCH /api/reservas/:id/cancelar` - Cancelar reserva própria (antes do início)

### Upload de imagens (Supabase Storage)

Envio em `multipart/form-data`, campo **`imagem`** (JPG, PNG, WEBP ou GIF, até 5 MB). A imagem é redimensionada (máx. 1200 px), convertida para WebP com `sharp` e salva no bucket público `imagens`. A URL pública é gravada no registro.

- `POST /api/uploads/eventos/:id` - Capa do evento (organizador dono) → atualiza `imagemUrl`
- `POST /api/uploads/locais/:id` - Foto do local (organizador) → atualiza `fotoUrl`
- `POST /api/uploads/categorias/:id` - Imagem de capa da modalidade (organizador) → atualiza `imagemUrl`
- `POST /api/uploads/perfil` - Foto de perfil do usuário logado → atualiza `fotoUrl`

### Dashboard (organizador)

- `GET /api/dashboard/estatisticas` - Números dos **próprios** eventos: ativos, inscritos, check-ins, cancelamentos, fila, vagas abertas e média de avaliação
- `GET /api/dashboard/eventos-populares` - Os 5 eventos do organizador com mais inscrições

## 📋 Regras de Negócio (RN)

| ID | Regra | Onde é garantida |
|----|-------|------------------|
| RN01 | Somente eventos ativos e futuros aceitam inscrições. | API |
| RN02 | Sem vagas, o atleta entra na lista de espera com a próxima posição (única por evento). | API (transação) + `UNIQUE (eventoId, posicao)` |
| RN03 | Um atleta não pode ter duas inscrições ativas no mesmo evento. | API + `UNIQUE` no banco |
| RN04 | O organizador só edita, cancela, exclui, faz check-in e vê inscritos dos **próprios** eventos. | API |
| RN05 | Ao cancelar uma inscrição, o 1º da fila é promovido e notificado; sem fila, a vaga é liberada. | API (transação) |
| RN06 | Apenas atletas com check-in podem avaliar um evento. | API |
| RN07 | Cada atleta avalia um evento uma única vez, com nota de 1 a 5. | API + `UNIQUE` e `CHECK` no banco |
| RN08 | Não é possível excluir evento com inscrições ativas (deve ser cancelado). | API |
| RN09 | Eventos não podem ser criados ou atualizados com data no passado. | API |
| RN10 | Cada usuário só altera ou exclui a própria conta. | API |
| RN11 | O mesmo local não pode ter dois eventos em horários que se sobreponham. | API + `EXCLUDE` (GiST) no banco |
| RN12 | Cancelar um evento cancela todas as inscrições confirmadas, esvazia a fila e notifica os atletas. | API (transação) |
| RN13 | Eventos cancelados ou finalizados não podem ser editados nem receber inscrições. | API |
| RN14 | Vagas disponíveis ficam sempre entre 0 e o total de vagas. | API + `CHECK` no banco |
| RN15 | O atleta não pode estar inscrito em dois eventos no mesmo horário. | API |
| RN16 | Não é possível cancelar a inscrição depois que o evento começou. | API |
| RN17 | O check-in abre 1 hora antes do início e fecha no fim do evento. | API |
| RN18 | O evento não pode ter mais vagas do que a capacidade do local. | API |

### Modelo de dados e imagens

- Diagrama do modelo de dados (DER) e regras garantidas pelo banco (UNIQUE, CHECK, EXCLUDE, ON DELETE, índices, gatilhos de `atualizadoEm`, RLS): [`docs/DER.md`](docs/DER.md)
- Origem, autor e licença de cada foto: [`docs/creditos-imagens.md`](docs/creditos-imagens.md)
- Conferência das regras no banco por SQL: `scripts/verificar-regras.sql`

## 🔒 Segurança e robustez

- **Senhas** com hash bcrypt; nunca aparecem nas respostas. Senha mínima de 8 caracteres com letra e número.
- **JWT** com expiração; o token é recusado se o usuário não existir mais.
- **Autorização por dono**: organizador só mexe nos próprios eventos; usuário só na própria conta.
- **Limite de tentativas** de login (10 falhas a cada 15 min por IP) e de cadastros.
- **Concorrência**: inscrição, cancelamento e cancelamento de evento travam a linha do evento (`SELECT ... FOR UPDATE`) dentro de uma transação, então duas pessoas nunca pegam a mesma vaga ou a mesma posição na fila.
- **Validação** de toda entrada com Zod (`.strict()` recusa campos extras, como tentar enviar `papel`). E-mails normalizados (sem espaços, minúsculos).
- **Consultas parametrizadas** (Prisma e `$queryRaw` com template), `helmet`, CORS restrito, limite de 100 kB no corpo, JSON inválido responde 400 e erros 500 nunca expõem detalhes técnicos.
- **Restrições no banco** (`CHECK`, `UNIQUE`, chaves estrangeiras) seguram as regras mesmo se a API falhar.

## 🧩 Coleção do Insomnia

Importe `docs/insomnia/arenapulse-api.insomnia.json` no Insomnia (*Import → From File*). São 56 requisições em 9 pastas, com ambientes **Local** e **Deploy**. Faça um dos logins, copie o `token` da resposta para a variável `token` do ambiente e use as demais rotas.

## 📦 Deploy (Render)

API em produção: **https://esporte-comunidade-api.onrender.com** (Swagger em `/api-docs`). O deploy é manual: depois de cada merge na `main`, use *Manual Deploy → Deploy latest commit* no painel do Render.

1. Web Service Node conectado ao repositório.
2. Build Command: `npm install` (o `postinstall` já roda `prisma generate`).
3. Start Command: `npx prisma migrate deploy && npm start` (aplica migrations pendentes e sobe a API).
4. Health check: `/health`.
5. Variáveis de ambiente (veja `.env.example`):
   - `DATABASE_URL` — **pooler** do Supabase, porta 6543, `?pgbouncer=true` (o host direto `db.<ref>.supabase.co` é só IPv6 e não funciona no Render)
   - `DIRECT_URL` — pooler em modo sessão (porta 5432), usado pelas migrations
   - `JWT_SECRET` (longa e aleatória), `JWT_EXPIRES_IN`, `BCRYPT_SALT_ROUNDS`, `NODE_ENV=production`
   - `FRONTEND_URL` — URL(s) extras do front separadas por vírgula (CORS; o front da Vercel, as prévias do time e o localhost já são liberados no código)
   - `SUPABASE_URL`, `SUPABASE_BUCKET=imagens` e a chave do Storage (`SUPABASE_SERVICE_ROLE_KEY`, ou `SUPABASE_PUBLISHABLE_KEY` com a policy abaixo)

> No plano gratuito o Render "dorme" após 15 min sem acesso: a primeira requisição pode levar ~50 s.

### Storage (bucket de imagens)

O bucket `imagens` é público para leitura. O ideal é o back usar a chave secreta (`SUPABASE_SERVICE_ROLE_KEY`). Sem ela, o back usa a chave publishable e o bucket precisa desta policy (somente INSERT, somente no bucket `imagens`, que aceita só imagens até 5 MB):

```sql
create policy "api_upload_imagens" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'imagens');
```

Depois de configurar a chave secreta no Render, remova a policy: `drop policy "api_upload_imagens" on storage.objects;`

## 🧾 Documentação e testes reais

- `docs/postman/` — coleção Postman v2.1 com todas as rotas, exemplos de resposta reais e ambientes Local/Produção.
- `docs/relatorio-testes/` — PDF com a documentação das rotas e o resultado da bateria de testes executada contra o Supabase real.
- `scripts/testes-api/run-tests.mjs` — script que executa a bateria (`BASE_URL=https://.../api TESTAR_UPLOAD=1 node scripts/testes-api/run-tests.mjs saida.json`). Resultados: 168/168 casos aprovados em produção (01/12/2026) e 181/181 contra a API local (04/12/2026, repetida depois das mudanças da versão 1.4, e de novo em 06/12/2026), em `scripts/testes-api/resultados/`. Teste de cadastrar e excluir pelo front e pela API: 21/21 local; em produção, os registros de teste criados foram todos excluídos.
- `npm test` (Jest + Supertest): 162 testes em 15 arquivos, 162 aprovados (04/12/2026, com a PR #35 que libera excluir local com reserva cancelada; repetido em 06/12/2026 com o mesmo resultado).
- Casos de tela de 06/12/2026 (criar e cancelar evento, check-in, reservar e cancelar reserva, filtros do Explorar, login e cadastro): 14/14, no adendo 1.5 do dossiê (`docs/dossie/`).

## 📄 Documentação Adicional

- `docs/API_DOCUMENTATION.md` - Padrão de respostas, erros e códigos HTTP.
- `docs/insomnia/arenapulse-api.insomnia.json` - Coleção exportada do Insomnia.
- `docs/TEST_CASES.md` - Matriz de testes automatizados (Jest) e da bateria de testes reais da API.

## 👥 Equipe

Projeto da **equipe Pugiles** (turma 2TDS2, professor Eduardo Cesar Correia): Thales, Vitor Boehm, Vitor Nunes, Lucas Tavares, Henrico e Kaike.

Desenvolvido para o Desafio Tech 2026 - SENAI Valinhos - Técnico em Desenvolvimento de Sistemas.