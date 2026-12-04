// Bateria de testes reais da API Esporte e Comunidade.
// Uso: BASE_URL=https://.../api node run-tests.mjs saida.json
import fs from 'node:fs';


// Nada de token ou senha em texto nos resultados gravados (o arquivo pode ir para o repositório)
const JWT_RE = /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g;
const mascarar = (v, chave = '') => {
  if (typeof v === 'string') return /^(senha|senhaAtual|novaSenha|password)$/i.test(chave) && v ? '********' : v.replace(JWT_RE, 'eyJ***');
  if (Array.isArray(v)) return v.map((x) => mascarar(x));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, mascarar(x, k)]));
  return v;
};

const BASE = process.env.BASE_URL || 'http://localhost:3001/api';
const ROOT = BASE.replace(/\/api$/, '');
const SAIDA = process.argv[2] || 'resultados.json';
const SENHA_SEED = process.env.SENHA_SEED || 'senha123';
const STAMP = Date.now().toString().slice(-6);
const resultados = [];
const ctx = {};
const tokens = {};

const dias = (n, hora) => {
  const d = new Date(Date.now() + n * 86400000);
  d.setUTCHours(hora, 0, 0, 0);
  return d.toISOString().replace('.000Z', '-00:00').replace(/-00:00$/, 'Z');
};

async function req(caso) {
  const { metodo, rota, auth = null, body, query, esperado, grupo, titulo, form, origem } = caso;
  let url = (caso.raiz ? ROOT : BASE) + rota;
  if (query) url += '?' + new URLSearchParams(query).toString();
  const headers = {};
  if (auth) headers.Authorization = `Bearer ${tokens[auth]}`;
  if (origem) { headers.Origin = origem; if (metodo === 'OPTIONS') headers['Access-Control-Request-Method'] = 'GET'; }
  let payload;
  if (form) { payload = form(); }
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = typeof body === 'string' ? body : JSON.stringify(body); }
  const t0 = performance.now();
  let status = 0, texto = '', json = null, ctype = '', cabecalhos = new Headers();
  try {
    const r = await fetch(url, { method: metodo, headers, body: payload });
    status = r.status; ctype = r.headers.get('content-type') || ''; cabecalhos = r.headers;
    texto = await r.text();
    try { json = JSON.parse(texto); } catch { json = null; }
  } catch (e) { texto = 'ERRO DE REDE: ' + e.message; }
  const ms = Math.round(performance.now() - t0);
  const esperados = Array.isArray(esperado) ? esperado : [esperado];
  const ok = esperados.includes(status) && (!caso.validar || Boolean(caso.validar(json, cabecalhos)));
  const reg = {
    id: `R${String(resultados.length + 1).padStart(3, '0')}`, grupo, titulo, metodo,
    rota: caso.rotaDoc || rota.replace(/\/\d+(?=\/|$)/g, '/:id'), url: url.replace(ROOT, ''), auth: auth || 'público',
    corpoEnviado: caso.corpoDoc ?? body ?? null, ...(origem ? { origem, liberadoPara: cabecalhos.get('access-control-allow-origin') } : {}), esperado: esperados, status, ok, ms,
    resposta: json ?? (ctype.includes('html') ? '[HTML da página Swagger UI]' : texto.slice(0, 300)),
    quando: new Date().toISOString(),
  };
  resultados.push(reg);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${reg.id} ${status} (${esperados.join('/')}) ${metodo} ${reg.url} ${ms}ms${ok ? '' : ' :: ' + texto.slice(0, 160)}`);
  return json;
}

const G = {
  base: 'Utilitários', auth: 'Autenticação', usr: 'Usuários', cat: 'Categorias', loc: 'Locais',
  evt: 'Eventos', ins: 'Inscrições e lista de espera', res: 'Reservas', ava: 'Avaliações',
  not: 'Notificações', dash: 'Dashboard', up: 'Upload de imagens',
};

async function main() {
  // ---------- Utilitários ----------
  await req({ grupo: G.base, titulo: 'Raiz da API', metodo: 'GET', rota: '/', raiz: true, esperado: 200 });
  await req({ grupo: G.base, titulo: 'Health check', metodo: 'GET', rota: '/health', raiz: true, esperado: 200 });
  await req({ grupo: G.base, titulo: 'Documentação Swagger UI', metodo: 'GET', rota: '/api-docs/', raiz: true, esperado: 200 });
  await req({ grupo: G.base, titulo: 'Rota inexistente retorna 404', metodo: 'GET', rota: '/rota-que-nao-existe', esperado: 404 });
  // CORS: o front da Vercel (produção e prévias) é liberado; outra origem não recebe o cabeçalho
  const libera = (o) => (j, h) => h.get('access-control-allow-origin') === o;
  for (const [titulo, o] of [['CORS: front da Vercel liberado', 'https://front-esporte-comunidade.vercel.app'], ['CORS: prévia da Vercel liberada', 'https://front-esporte-comunidade-git-teste-vitorfnunes6-7882.vercel.app'], ['CORS: front no Render liberado', 'https://esporte-comunidade-front.onrender.com']]) {
    await req({ grupo: G.base, titulo, metodo: 'OPTIONS', rota: '/eventos', origem: o, esperado: 204, validar: libera(o) });
  }
  await req({ grupo: G.base, titulo: 'CORS: origem desconhecida não é liberada', metodo: 'GET', rota: '/eventos', origem: 'https://site-estranho.example.com', esperado: 200, validar: (j, h) => !h.get('access-control-allow-origin') });
  // Caractere nulo (%00 na URL ou \u0000 no JSON) responde 400 em vez de erro 500
  await req({ grupo: G.base, titulo: 'Erro: caractere nulo na busca de eventos', metodo: 'GET', rota: '/eventos', rotaDoc: '/eventos?q=%00', query: { q: '\u0000' }, esperado: 400 });
  await req({ grupo: G.base, titulo: 'Erro: caractere nulo no filtro de locais', metodo: 'GET', rota: '/locais', rotaDoc: '/locais?q=%00', query: { q: 'arena\u0000' }, esperado: 400 });
  await req({ grupo: G.base, titulo: 'Erro: caractere nulo no corpo JSON', metodo: 'POST', rota: '/auth/register', body: { nome: 'TESTE Nulo\u0000', email: `teste.nulo.${STAMP}@teste.com`, senha: 'Teste1234' }, esperado: 400 });

  // ---------- Autenticação ----------
  const email1 = `teste.atleta1.${STAMP}@teste.com`, email2 = `teste.atleta2.${STAMP}@teste.com`, email3 = `teste.atleta3.${STAMP}@teste.com`;
  const senha = 'Teste1234';
  let r = await req({ grupo: G.auth, titulo: 'Cadastro de participante', metodo: 'POST', rota: '/auth/register', body: { nome: 'TESTE Atleta Um', email: email1, senha, telefone: `(19) 98${STAMP.slice(0, 3)}-${STAMP.slice(3)}0` }, esperado: 201 });
  ctx.u1 = r?.data?.id ?? r?.usuario?.id;
  r = await req({ grupo: G.auth, titulo: 'Cadastro do 2º participante', metodo: 'POST', rota: '/auth/register', body: { nome: 'TESTE Atleta Dois', email: email2, senha }, esperado: 201 });
  ctx.u2 = r?.data?.id ?? r?.usuario?.id;
  r = await req({ grupo: G.auth, titulo: 'Cadastro do 3º participante (para exclusão)', metodo: 'POST', rota: '/auth/register', body: { nome: 'TESTE Atleta Tres', email: email3, senha }, esperado: 201 });
  ctx.u3 = r?.data?.id ?? r?.usuario?.id;
  await req({ grupo: G.auth, titulo: 'Erro: e-mail já cadastrado', metodo: 'POST', rota: '/auth/register', body: { nome: 'TESTE Duplicado', email: email1, senha }, esperado: 409 });
  await req({ grupo: G.auth, titulo: 'Erro: senha fraca / e-mail inválido', metodo: 'POST', rota: '/auth/register', body: { nome: 'TE', email: 'invalido', senha: '123' }, esperado: 400 });
  await req({ grupo: G.auth, titulo: 'Erro: tentar se cadastrar como ORGANIZADOR', metodo: 'POST', rota: '/auth/register', body: { nome: 'TESTE Hacker', email: `teste.hacker.${STAMP}@teste.com`, senha, papel: 'ORGANIZADOR' }, esperado: 400 });
  await req({ grupo: G.auth, titulo: 'Erro: JSON malformado', metodo: 'POST', rota: '/auth/register', body: '{"nome": "x",', corpoDoc: '{"nome": "x",  (JSON inválido)', esperado: 400 });
  r = await req({ grupo: G.auth, titulo: 'Login do participante', metodo: 'POST', rota: '/auth/login', body: { email: email1, senha }, corpoDoc: { email: email1, senha: '********' }, esperado: 200 });
  tokens.p1 = r?.token;
  r = await req({ grupo: G.auth, titulo: 'Login do 2º participante', metodo: 'POST', rota: '/auth/login', body: { email: email2, senha }, corpoDoc: { email: email2, senha: '********' }, esperado: 200 });
  tokens.p2 = r?.token;
  r = await req({ grupo: G.auth, titulo: 'Login do 3º participante', metodo: 'POST', rota: '/auth/login', body: { email: email3, senha }, corpoDoc: { email: email3, senha: '********' }, esperado: 200 });
  tokens.p3 = r?.token;
  r = await req({ grupo: G.auth, titulo: 'Login do organizador (seed)', metodo: 'POST', rota: '/auth/login', body: { email: 'lucas@esporte.com', senha: SENHA_SEED }, corpoDoc: { email: 'lucas@esporte.com', senha: '********' }, esperado: 200 });
  tokens.org = r?.token; ctx.org = r?.usuario?.id;
  r = await req({ grupo: G.auth, titulo: 'Login de participante do seed (presente no futebol)', metodo: 'POST', rota: '/auth/login', body: { email: 'rafael@esporte.com', senha: SENHA_SEED }, corpoDoc: { email: 'rafael@esporte.com', senha: '********' }, esperado: 200 });
  tokens.rafael = r?.token;
  r = await req({ grupo: G.auth, titulo: 'Login da conta de demonstração (atleta) por e-mail', metodo: 'POST', rota: '/auth/login', body: { email: 'atleta@teste.com', senha: '123456' }, corpoDoc: { email: 'atleta@teste.com', senha: '********' }, esperado: 200 });
  r = await req({ grupo: G.auth, titulo: 'Login da conta de demonstração (atleta) por telefone', metodo: 'POST', rota: '/auth/login', body: { telefone: '11999990001', senha: '123456' }, corpoDoc: { telefone: '11999990001', senha: '********' }, esperado: 200 });
  r = await req({ grupo: G.auth, titulo: 'Login da conta de demonstração (organizador) por e-mail', metodo: 'POST', rota: '/auth/login', body: { email: 'organizador@teste.com', senha: '123456' }, corpoDoc: { email: 'organizador@teste.com', senha: '********' }, esperado: 200 });
  r = await req({ grupo: G.auth, titulo: 'Login da conta de demonstração (organizador) por telefone formatado', metodo: 'POST', rota: '/auth/login', body: { telefone: '(11) 99999-0002', senha: '123456' }, corpoDoc: { telefone: '(11) 99999-0002', senha: '********' }, esperado: 200 });
  await req({ grupo: G.auth, titulo: 'Erro: login por telefone com senha errada', metodo: 'POST', rota: '/auth/login', body: { telefone: '11999990001', senha: 'Errada999' }, corpoDoc: { telefone: '11999990001', senha: '********' }, esperado: 401 });
  await req({ grupo: G.auth, titulo: 'Erro: login por telefone inexistente', metodo: 'POST', rota: '/auth/login', body: { telefone: '11900000000', senha: '123456' }, corpoDoc: { telefone: '11900000000', senha: '********' }, esperado: 401 });
  await req({ grupo: G.auth, titulo: 'Erro: login sem e-mail e sem telefone', metodo: 'POST', rota: '/auth/login', body: { senha: '123456' }, corpoDoc: { senha: '********' }, esperado: 400 });
  await req({ grupo: G.auth, titulo: 'Erro: senha errada', metodo: 'POST', rota: '/auth/login', body: { email: email1, senha: 'Errada999' }, corpoDoc: { email: email1, senha: '********' }, esperado: 401 });
  await req({ grupo: G.auth, titulo: 'Usuário autenticado (me)', metodo: 'GET', rota: '/auth/me', auth: 'p1', esperado: 200 });
  await req({ grupo: G.auth, titulo: 'Erro: sem token', metodo: 'GET', rota: '/auth/me', esperado: 401 });
  tokens.invalido = 'abc.def.ghi';
  await req({ grupo: G.auth, titulo: 'Erro: token inválido', metodo: 'GET', rota: '/auth/me', auth: 'invalido', esperado: 401 });
  await req({ grupo: G.auth, titulo: 'Atualizar o próprio perfil', metodo: 'PUT', rota: '/auth/me', auth: 'p1', body: { bio: 'TESTE bio do atleta', bairro: 'Centro', posicao: 'Ala', vinculo: 'MENSALISTA' }, esperado: 200 });
  await req({ grupo: G.auth, titulo: 'Erro: alterar senha com senha atual errada', metodo: 'PUT', rota: '/auth/password', auth: 'p1', body: { senhaAtual: 'Errada999', novaSenha: 'NovaSenha123' }, corpoDoc: { senhaAtual: '********', novaSenha: '********' }, esperado: [400, 401] });
  await req({ grupo: G.auth, titulo: 'Alterar senha', metodo: 'PUT', rota: '/auth/password', auth: 'p1', body: { senhaAtual: senha, novaSenha: 'NovaSenha123' }, corpoDoc: { senhaAtual: '********', novaSenha: '********' }, esperado: 200 });
  r = await req({ grupo: G.auth, titulo: 'Login com a nova senha', metodo: 'POST', rota: '/auth/login', body: { email: email1, senha: 'NovaSenha123' }, corpoDoc: { email: email1, senha: '********' }, esperado: 200 });
  if (r?.token) tokens.p1 = r.token;

  // ---------- Categorias ----------
  await req({ grupo: G.cat, titulo: 'Listar categorias', metodo: 'GET', rota: '/categorias', esperado: 200 });
  await req({ grupo: G.cat, titulo: 'Filtrar categorias ativas', metodo: 'GET', rota: '/categorias', query: { ativo: 'true', limit: 3 }, esperado: 200 });
  await req({ grupo: G.cat, titulo: 'Buscar categoria por ID', metodo: 'GET', rota: '/categorias/1', esperado: 200 });
  await req({ grupo: G.cat, titulo: 'Erro: categoria inexistente', metodo: 'GET', rota: '/categorias/999999', esperado: 404 });
  await req({ grupo: G.cat, titulo: 'Erro: ID inválido', metodo: 'GET', rota: '/categorias/abc', rotaDoc: '/categorias/:id', esperado: 400 });
  r = await req({ grupo: G.cat, titulo: 'Criar categoria (organizador)', metodo: 'POST', rota: '/categorias', auth: 'org', body: { nome: `TESTE Modalidade ${STAMP}`, descricao: 'Categoria criada pelos testes', cor: '#F97316', icone: 'teste' }, esperado: 201 });
  ctx.cat = r?.data?.id;
  await req({ grupo: G.cat, titulo: 'Erro: categoria duplicada', metodo: 'POST', rota: '/categorias', auth: 'org', body: { nome: `TESTE Modalidade ${STAMP}` }, esperado: 409 });
  await req({ grupo: G.cat, titulo: 'Erro: participante não pode criar categoria', metodo: 'POST', rota: '/categorias', auth: 'p1', body: { nome: `TESTE Proibida ${STAMP}` }, esperado: 403 });
  await req({ grupo: G.cat, titulo: 'Erro: criar sem token', metodo: 'POST', rota: '/categorias', body: { nome: `TESTE Sem token ${STAMP}` }, esperado: 401 });
  await req({ grupo: G.cat, titulo: 'Atualizar categoria', metodo: 'PUT', rota: `/categorias/${ctx.cat}`, auth: 'org', body: { nome: `TESTE Modalidade ${STAMP}`, descricao: 'Descrição atualizada', cor: '#22C55E', icone: 'teste', ativo: true }, esperado: 200 });

  // ---------- Locais ----------
  await req({ grupo: G.loc, titulo: 'Listar locais', metodo: 'GET', rota: '/locais', esperado: 200 });
  await req({ grupo: G.loc, titulo: 'Filtrar locais (bairro + busca)', metodo: 'GET', rota: '/locais', query: { bairro: 'Parque', q: 'arena' }, esperado: 200 });
  await req({ grupo: G.loc, titulo: 'Filtrar locais por tipo e cidade', metodo: 'GET', rota: '/locais', query: { tipo: 'Quadra', ativo: 'true', limit: 2 }, esperado: 200 });
  await req({ grupo: G.loc, titulo: 'Filtro novo: capacidadeMin + precoMax + ordenar por preço', metodo: 'GET', rota: '/locais', query: {"capacidadeMin":10,"precoMax":200,"ordenar":"preco"}, esperado: 200 });
  await req({ grupo: G.loc, titulo: 'Filtro novo: comodidade (Vestiário) + ordenar por capacidade', metodo: 'GET', rota: '/locais', query: {"comodidade":"Vestiário","ordenar":"capacidade"}, esperado: 200 });
  await req({ grupo: G.loc, titulo: 'Filtro novo: ordenar por mais recentes', metodo: 'GET', rota: '/locais', query: {"ordenar":"recentes","limit":3}, esperado: 200 });
  await req({ grupo: G.loc, titulo: 'Buscar local por ID', metodo: 'GET', rota: '/locais/1', esperado: 200 });
  await req({ grupo: G.loc, titulo: 'Erro: local inexistente', metodo: 'GET', rota: '/locais/999999', esperado: 404 });
  await req({ grupo: G.loc, titulo: 'Agenda do local em uma data', metodo: 'GET', rota: '/locais/1/agenda', query: { data: dias(0, 12).slice(0, 10) }, esperado: 200 });
  await req({ grupo: G.loc, titulo: 'Erro: agenda com data inválida', metodo: 'GET', rota: '/locais/1/agenda', query: { data: '01-12-2026' }, esperado: 400 });
  r = await req({ grupo: G.loc, titulo: 'Criar local (organizador)', metodo: 'POST', rota: '/locais', auth: 'org', body: { nome: `TESTE Quadra ${STAMP}`, endereco: 'Rua dos Testes, 100', bairro: 'Centro', cidade: 'Valinhos', cep: '13270-000', capacidade: 20, tipo: 'Quadra', comodidades: ['Vestiário', 'Iluminação LED'], precoHora: 120 }, esperado: 201 });
  ctx.loc = r?.data?.id;
  await req({ grupo: G.loc, titulo: 'Erro: local com dados inválidos', metodo: 'POST', rota: '/locais', auth: 'org', body: { nome: 'X', cidade: '', cep: '1' }, esperado: 400 });
  await req({ grupo: G.loc, titulo: 'Atualizar local', metodo: 'PUT', rota: `/locais/${ctx.loc}`, auth: 'org', body: { nome: `TESTE Quadra ${STAMP}`, endereco: 'Rua dos Testes, 200', bairro: 'Centro', cidade: 'Valinhos', cep: '13270-000', capacidade: 20, tipo: 'Quadra', comodidades: ['Vestiário'], precoHora: 150 }, esperado: 200 });

  // ---------- Eventos ----------
  await req({ grupo: G.evt, titulo: 'Listar eventos (padrão)', metodo: 'GET', rota: '/eventos', esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro: texto + futuros + com vagas + paginação', metodo: 'GET', rota: '/eventos', query: { q: 'futebol', periodo: 'futuros', vagas: 'com_vagas', ordenar: 'data', page: 1, limit: 5 }, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro: categoria + bairro', metodo: 'GET', rota: '/eventos', query: { categoria: 1, bairro: 'Parque' }, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro: eventos lotados', metodo: 'GET', rota: '/eventos', query: { vagas: 'lotados' }, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro: preço máximo ordenado por preço', metodo: 'GET', rota: '/eventos', query: { precoMax: 30, ordenar: 'preco' }, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro: gratuitos', metodo: 'GET', rota: '/eventos', query: { gratuito: 'true' }, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro: intervalo de datas', metodo: 'GET', rota: '/eventos', query: { dataInicio: '2026-12-01', dataFim: '2026-12-31' }, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro: nível + gênero + status', metodo: 'GET', rota: '/eventos', query: { nivel: 'INTERMEDIARIO', genero: 'MISTO', status: 'ATIVO' }, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro: eventos passados (finalizados)', metodo: 'GET', rota: '/eventos', query: { periodo: 'passados', status: 'FINALIZADO' }, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Erro: filtro com valor inválido', metodo: 'GET', rota: '/eventos', query: { status: 'XYZ' }, esperado: 400 });
  await req({ grupo: G.evt, titulo: 'Filtro novo: várias categorias (categorias=1,2)', metodo: 'GET', rota: '/eventos', query: {"categorias":"1,2"}, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro novo: período = hoje', metodo: 'GET', rota: '/eventos', query: {"periodo":"hoje"}, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro novo: período = semana', metodo: 'GET', rota: '/eventos', query: {"periodo":"semana"}, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro novo: precoMin + ordenar por maior preço', metodo: 'GET', rota: '/eventos', query: {"precoMin":10,"ordenar":"preco_desc"}, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro novo: vagasMin + ordenar por populares', metodo: 'GET', rota: '/eventos', query: {"vagasMin":3,"ordenar":"populares"}, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Filtro novo: cidade + ordenar por título', metodo: 'GET', rota: '/eventos', query: {"cidade":"Valinhos","ordenar":"titulo","limit":5}, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Erro: categorias com valor inválido', metodo: 'GET', rota: '/eventos', query: {"categorias":"a,b"}, esperado: 400 });
  await req({ grupo: G.evt, titulo: 'Erro: dataInicio maior que dataFim', metodo: 'GET', rota: '/eventos', query: { dataInicio: '2026-12-31', dataFim: '2026-12-01' }, esperado: 400 });
  await req({ grupo: G.evt, titulo: 'Resumo (atividades hoje / vagas abertas)', metodo: 'GET', rota: '/eventos/resumo', esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Buscar evento por ID', metodo: 'GET', rota: '/eventos/1', esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Erro: evento inexistente', metodo: 'GET', rota: '/eventos/999999', esperado: 404 });
  await req({ grupo: G.evt, titulo: 'Erro: ID de evento inválido', metodo: 'GET', rota: '/eventos/abc', rotaDoc: '/eventos/:id', esperado: 400 });
  const evtBody = (extra = {}) => ({ titulo: `TESTE Partida ${STAMP}`, descricao: 'Evento criado pela bateria de testes', regras: 'Chegar 10 min antes', dataHora: dias(10, 22), duracaoMin: 90, vagasTotal: 1, preco: 15, genero: 'MISTO', nivel: 'LIVRE', categoriaId: ctx.cat, localId: ctx.loc, ...extra });
  r = await req({ grupo: G.evt, titulo: 'Criar evento (organizador)', metodo: 'POST', rota: '/eventos', auth: 'org', body: evtBody(), esperado: 201 });
  ctx.evt = r?.data?.id;
  r = await req({ grupo: G.evt, titulo: 'Criar 2º evento (sem inscritos, para exclusão)', metodo: 'POST', rota: '/eventos', auth: 'org', body: evtBody({ titulo: `TESTE Partida Extra ${STAMP}`, dataHora: dias(12, 22), vagasTotal: 10 }), esperado: 201 });
  ctx.evt2 = r?.data?.id;
  await req({ grupo: G.evt, titulo: 'Erro: data no passado', metodo: 'POST', rota: '/eventos', auth: 'org', body: evtBody({ dataHora: '2020-01-01T10:00:00Z' }), esperado: 400 });
  await req({ grupo: G.evt, titulo: 'Erro: choque de horário no mesmo local', metodo: 'POST', rota: '/eventos', auth: 'org', body: evtBody({ titulo: `TESTE Choque ${STAMP}` }), esperado: [400, 409] });
  await req({ grupo: G.evt, titulo: 'Erro: vagas acima da capacidade do local', metodo: 'POST', rota: '/eventos', auth: 'org', body: evtBody({ titulo: `TESTE Capacidade ${STAMP}`, dataHora: dias(14, 22), vagasTotal: 50 }), esperado: 400 });
  await req({ grupo: G.evt, titulo: 'Erro: categoria inexistente', metodo: 'POST', rota: '/eventos', auth: 'org', body: evtBody({ categoriaId: 999999, dataHora: dias(15, 22) }), esperado: 404 });
  await req({ grupo: G.evt, titulo: 'Erro: participante não pode criar evento', metodo: 'POST', rota: '/eventos', auth: 'p1', body: evtBody(), esperado: 403 });
  await req({ grupo: G.evt, titulo: 'Atualizar evento', metodo: 'PUT', rota: `/eventos/${ctx.evt}`, auth: 'org', body: evtBody({ descricao: 'Descrição atualizada pelos testes' }), esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Detalhe público do evento sem o e-mail do organizador', metodo: 'GET', rota: `/eventos/${ctx.evt}`, esperado: 200, validar: (j) => j?.data?.organizador?.nome && !('email' in j.data.organizador) });
  await req({ grupo: G.evt, titulo: 'Meus eventos (organizador)', metodo: 'GET', rota: '/eventos/minhas', auth: 'org', esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Erro: participante em "meus eventos"', metodo: 'GET', rota: '/eventos/minhas', auth: 'p1', esperado: 403 });
  await req({ grupo: G.evt, titulo: 'Erro: finalizar evento que ainda não começou', metodo: 'PATCH', rota: `/eventos/${ctx.evt2}/finalizar`, auth: 'org', esperado: 400 });

  // ---------- Inscrições ----------
  r = await req({ grupo: G.ins, titulo: 'Inscrever participante (com vaga)', metodo: 'POST', rota: '/inscricoes', auth: 'p1', body: { eventoId: ctx.evt }, esperado: 201 });
  ctx.insc1 = r?.data?.id;
  await req({ grupo: G.ins, titulo: 'Erro: inscrição duplicada', metodo: 'POST', rota: '/inscricoes', auth: 'p1', body: { eventoId: ctx.evt }, esperado: 409 });
  await req({ grupo: G.ins, titulo: 'Evento lotado: 2º participante vai para a lista de espera', metodo: 'POST', rota: '/inscricoes', auth: 'p2', body: { eventoId: ctx.evt }, esperado: [201, 202] });
  await req({ grupo: G.ins, titulo: 'Erro: já está na lista de espera', metodo: 'POST', rota: '/inscricoes', auth: 'p2', body: { eventoId: ctx.evt }, esperado: 409 });
  await req({ grupo: G.ins, titulo: 'Erro: organizador não se inscreve', metodo: 'POST', rota: '/inscricoes', auth: 'org', body: { eventoId: ctx.evt }, esperado: 403 });
  await req({ grupo: G.ins, titulo: 'Erro: evento inexistente', metodo: 'POST', rota: '/inscricoes', auth: 'p3', body: { eventoId: 999999 }, esperado: 404 });
  await req({ grupo: G.ins, titulo: 'Minhas inscrições', metodo: 'GET', rota: '/inscricoes/minhas', auth: 'p1', esperado: 200 });
  await req({ grupo: G.ins, titulo: 'Minhas inscrições (filtro status + período)', metodo: 'GET', rota: '/inscricoes/minhas', auth: 'p1', query: { status: 'CONFIRMADO', periodo: 'proximas' }, esperado: 200 });
  await req({ grupo: G.ins, titulo: 'Minhas filas de espera', metodo: 'GET', rota: '/inscricoes/minhas/espera', auth: 'p2', esperado: 200 });
  await req({ grupo: G.ins, titulo: 'Participantes do evento (organizador)', metodo: 'GET', rota: `/inscricoes/evento/${ctx.evt}`, auth: 'org', esperado: 200 });
  await req({ grupo: G.ins, titulo: 'Lista de espera do evento (organizador)', metodo: 'GET', rota: `/inscricoes/evento/${ctx.evt}/espera`, auth: 'org', esperado: 200 });
  await req({ grupo: G.ins, titulo: 'Erro: participante vendo inscritos do evento', metodo: 'GET', rota: `/inscricoes/evento/${ctx.evt}`, auth: 'p1', esperado: 403 });
  await req({ grupo: G.ins, titulo: 'Sair da lista de espera', metodo: 'DELETE', rota: `/inscricoes/espera/${ctx.evt}`, rotaDoc: '/inscricoes/espera/:eventoId', auth: 'p2', esperado: 200 });
  await req({ grupo: G.ins, titulo: 'Erro: sair de fila em que não está', metodo: 'DELETE', rota: `/inscricoes/espera/${ctx.evt}`, rotaDoc: '/inscricoes/espera/:eventoId', auth: 'p2', esperado: 404 });
  await req({ grupo: G.ins, titulo: 'Voltar para a lista de espera', metodo: 'POST', rota: '/inscricoes', auth: 'p2', body: { eventoId: ctx.evt }, esperado: [201, 202] });
  await req({ grupo: G.ins, titulo: 'Erro: check-in fora da janela (evento em 10 dias)', metodo: 'PATCH', rota: `/inscricoes/${ctx.insc1}/checkin`, auth: 'org', esperado: 400 });
  await req({ grupo: G.ins, titulo: 'Erro: cancelar inscrição de outra pessoa', metodo: 'PATCH', rota: `/inscricoes/${ctx.insc1}/cancelar`, auth: 'p3', esperado: 403 });
  await req({ grupo: G.ins, titulo: 'Cancelar inscrição (promove o 1º da fila)', metodo: 'PATCH', rota: `/inscricoes/${ctx.insc1}/cancelar`, auth: 'p1', esperado: 200 });
  await req({ grupo: G.ins, titulo: 'Erro: cancelar inscrição já cancelada', metodo: 'PATCH', rota: `/inscricoes/${ctx.insc1}/cancelar`, auth: 'p1', esperado: [400, 409] });
  r = await req({ grupo: G.ins, titulo: '2º participante agora confirmado (promovido da fila)', metodo: 'GET', rota: '/inscricoes/minhas', auth: 'p2', esperado: 200 });
  ctx.insc2 = r?.data?.find((i) => i.eventoId === ctx.evt)?.id;
  // check-in real: cria um evento que começa em 30 min (dentro da janela de 1 h) no local de teste,
  // sem alterar nenhum dado do seed. O evento é cancelado no fim da bateria.
  r = await req({ grupo: G.evt, titulo: 'Criar evento que começa em 30 min (para o check-in)', metodo: 'POST', rota: '/eventos', auth: 'org', body: evtBody({ titulo: `TESTE Partida Agora ${STAMP}`, dataHora: new Date(Date.now() + 30 * 60000).toISOString(), vagasTotal: 2 }), esperado: 201 });
  ctx.evtAgora = r?.data?.id;
  r = await req({ grupo: G.ins, titulo: 'Inscrever participante no evento de agora', metodo: 'POST', rota: '/inscricoes', auth: 'p3', body: { eventoId: ctx.evtAgora }, esperado: 201 });
  r = await req({ grupo: G.ins, titulo: 'Participantes do evento de agora', metodo: 'GET', rota: `/inscricoes/evento/${ctx.evtAgora}`, rotaDoc: '/inscricoes/evento/:id', auth: 'org', esperado: 200 });
  const alvoId = r?.data?.find((i) => i.status === 'CONFIRMADO')?.id;
  if (alvoId) {
    await req({ grupo: G.ins, titulo: 'Check-in de participante (janela aberta)', metodo: 'PATCH', rota: `/inscricoes/${alvoId}/checkin`, rotaDoc: '/inscricoes/:id/checkin', auth: 'org', esperado: 200 });
    await req({ grupo: G.ins, titulo: 'Erro: check-in repetido', metodo: 'PATCH', rota: `/inscricoes/${alvoId}/checkin`, rotaDoc: '/inscricoes/:id/checkin', auth: 'org', esperado: [400, 409] });
  }

  // ---------- Notificações ----------
  r = await req({ grupo: G.not, titulo: 'Listar notificações', metodo: 'GET', rota: '/notificacoes', auth: 'p2', esperado: 200 });
  const notif = r?.data?.[0]?.id;
  await req({ grupo: G.not, titulo: 'Filtrar não lidas', metodo: 'GET', rota: '/notificacoes', auth: 'p2', query: { naoLidas: 'true' }, esperado: 200 });
  if (notif) await req({ grupo: G.not, titulo: 'Marcar uma como lida', metodo: 'PATCH', rota: `/notificacoes/${notif}/lida`, auth: 'p2', esperado: 200 });
  await req({ grupo: G.not, titulo: 'Erro: marcar notificação de outra pessoa', metodo: 'PATCH', rota: `/notificacoes/${notif || 1}/lida`, auth: 'p3', esperado: [403, 404] });
  await req({ grupo: G.not, titulo: 'Marcar todas como lidas', metodo: 'PATCH', rota: '/notificacoes/lidas', auth: 'p2', esperado: 200 });

  // ---------- Avaliações ----------
  await req({ grupo: G.ava, titulo: 'Avaliações de um evento', metodo: 'GET', rota: '/avaliacoes/evento/4', esperado: 200 });
  await req({ grupo: G.ava, titulo: 'Avaliações filtradas (melhores, nota 5)', metodo: 'GET', rota: '/avaliacoes/evento/4', query: { ordenar: 'melhores', nota: 5 }, esperado: 200 });
  await req({ grupo: G.ava, titulo: 'Buscar avaliação por ID', metodo: 'GET', rota: '/avaliacoes/1', esperado: 200 });
  await req({ grupo: G.ava, titulo: 'Erro: avaliação inexistente', metodo: 'GET', rota: '/avaliacoes/999999', esperado: 404 });
  await req({ grupo: G.ava, titulo: 'Erro: avaliar sem ter presença', metodo: 'POST', rota: '/avaliacoes', auth: 'p2', body: { eventoId: ctx.evt, nota: 5 }, esperado: 403 });
  await req({ grupo: G.ava, titulo: 'Erro: nota fora de 1 a 5', metodo: 'POST', rota: '/avaliacoes', auth: 'rafael', body: { eventoId: 1, nota: 7 }, esperado: 400 });
  r = await req({ grupo: G.ava, titulo: 'Criar avaliação (participante presente)', metodo: 'POST', rota: '/avaliacoes', auth: 'rafael', body: { eventoId: 1, nota: 5, comentario: 'TESTE avaliação automática' }, esperado: 201 });
  ctx.ava = r?.data?.id;
  await req({ grupo: G.ava, titulo: 'Erro: avaliar duas vezes', metodo: 'POST', rota: '/avaliacoes', auth: 'rafael', body: { eventoId: 1, nota: 4 }, esperado: 409 });
  await req({ grupo: G.ava, titulo: 'Atualizar avaliação (autor)', metodo: 'PUT', rota: `/avaliacoes/${ctx.ava}`, auth: 'rafael', body: { nota: 4, comentario: 'TESTE avaliação editada' }, esperado: 200 });
  await req({ grupo: G.ava, titulo: 'Erro: editar avaliação de outra pessoa', metodo: 'PUT', rota: `/avaliacoes/${ctx.ava}`, auth: 'p1', body: { nota: 1 }, esperado: 403 });
  await req({ grupo: G.ava, titulo: 'Excluir avaliação (autor)', metodo: 'DELETE', rota: `/avaliacoes/${ctx.ava}`, auth: 'rafael', esperado: [200, 204] });

  // ---------- Reservas ----------
  const ini = dias(20, 13), fim = dias(20, 15);
  r = await req({ grupo: G.res, titulo: 'Criar reserva de quadra', metodo: 'POST', rota: '/reservas', auth: 'p3', body: { localId: ctx.loc, dataHoraInicio: ini, dataHoraFim: fim }, esperado: 201 });
  ctx.res = r?.data?.id;
  await req({ grupo: G.res, titulo: 'Erro: horário já reservado', metodo: 'POST', rota: '/reservas', auth: 'p1', body: { localId: ctx.loc, dataHoraInicio: ini, dataHoraFim: fim }, esperado: 409 });
  await req({ grupo: G.res, titulo: 'Agenda do local mostra a reserva como horário ocupado', metodo: 'GET', rota: `/locais/${ctx.loc}/agenda`, rotaDoc: '/locais/:id/agenda', query: { data: ini.slice(0, 10) }, esperado: 200, validar: (j) => j?.data?.ocupados?.some((o) => o.tipo === 'RESERVA') });
  await req({ grupo: G.evt, titulo: 'Erro: evento sobre uma reserva da quadra', metodo: 'POST', rota: '/eventos', auth: 'org', body: evtBody({ titulo: `TESTE Sobre Reserva ${STAMP}`, dataHora: ini, duracaoMin: 60, vagasTotal: 5 }), esperado: 409 });
  await req({ grupo: G.evt, titulo: 'Erro: editar evento para cima de uma reserva', metodo: 'PUT', rota: `/eventos/${ctx.evt2}`, auth: 'org', body: evtBody({ titulo: `TESTE Partida Extra ${STAMP}`, dataHora: ini, duracaoMin: 60, vagasTotal: 10 }), esperado: 409 });
  await req({ grupo: G.res, titulo: 'Erro: horário ocupado por evento', metodo: 'POST', rota: '/reservas', auth: 'p1', body: { localId: ctx.loc, dataHoraInicio: dias(10, 22), dataHoraFim: dias(10, 23) }, esperado: 409 });
  await req({ grupo: G.res, titulo: 'Erro: fim antes do início', metodo: 'POST', rota: '/reservas', auth: 'p1', body: { localId: ctx.loc, dataHoraInicio: fim, dataHoraFim: ini }, esperado: 400 });
  await req({ grupo: G.res, titulo: 'Minhas reservas', metodo: 'GET', rota: '/reservas/minhas', auth: 'p3', esperado: 200 });
  await req({ grupo: G.res, titulo: 'Erro: cancelar reserva de outra pessoa', metodo: 'PATCH', rota: `/reservas/${ctx.res}/cancelar`, auth: 'p1', esperado: 403 });
  await req({ grupo: G.res, titulo: 'Cancelar reserva', metodo: 'PATCH', rota: `/reservas/${ctx.res}/cancelar`, auth: 'p3', esperado: 200 });
  await req({ grupo: G.res, titulo: 'Filtro novo: minhas reservas canceladas (status=CANCELADA)', metodo: 'GET', rota: '/reservas/minhas', auth: 'p3', query: {"status":"CANCELADA"}, esperado: 200 });
  await req({ grupo: G.res, titulo: 'Filtro novo: minhas reservas futuras (periodo=proximas)', metodo: 'GET', rota: '/reservas/minhas', auth: 'p3', query: {"periodo":"proximas"}, esperado: 200 });
  await req({ grupo: G.res, titulo: 'Erro: status de reserva inválido', metodo: 'GET', rota: '/reservas/minhas', auth: 'p3', query: {"status":"XYZ"}, esperado: 400 });

  // ---------- Usuários ----------
  await req({ grupo: G.usr, titulo: 'Listar usuários (organizador)', metodo: 'GET', rota: '/usuarios', auth: 'org', esperado: 200 });
  await req({ grupo: G.usr, titulo: 'Filtrar usuários (papel + vínculo)', metodo: 'GET', rota: '/usuarios', auth: 'org', query: { papel: 'PARTICIPANTE', vinculo: 'MENSALISTA' }, esperado: 200 });
  await req({ grupo: G.usr, titulo: 'Filtrar usuários (busca por nome)', metodo: 'GET', rota: '/usuarios', auth: 'org', query: { q: 'TESTE' }, esperado: 200 });
  await req({ grupo: G.usr, titulo: 'Filtro novo: posição + ordenar por recentes', metodo: 'GET', rota: '/usuarios', auth: 'org', query: {"posicao":"Goleiro","ordenar":"recentes"}, esperado: 200 });
  await req({ grupo: G.usr, titulo: 'Filtro novo: ordenar por nome', metodo: 'GET', rota: '/usuarios', auth: 'org', query: {"ordenar":"nome","limit":5}, esperado: 200 });
  await req({ grupo: G.usr, titulo: 'Erro: participante listando usuários', metodo: 'GET', rota: '/usuarios', auth: 'p1', esperado: 403 });
  await req({ grupo: G.usr, titulo: 'Perfil público do usuário', metodo: 'GET', rota: `/usuarios/${ctx.org}/perfil`, esperado: 200 });
  await req({ grupo: G.usr, titulo: 'Buscar o próprio usuário', metodo: 'GET', rota: `/usuarios/${ctx.u1}`, auth: 'p1', esperado: 200 });
  await req({ grupo: G.usr, titulo: 'Erro: participante vendo outro usuário', metodo: 'GET', rota: `/usuarios/${ctx.u2}`, auth: 'p1', esperado: 403 });
  await req({ grupo: G.usr, titulo: 'Atualizar o próprio usuário', metodo: 'PUT', rota: `/usuarios/${ctx.u1}`, auth: 'p1', body: { nome: 'TESTE Atleta Um Editado', bairro: 'Jardim' }, esperado: 200 });
  await req({ grupo: G.usr, titulo: 'Erro: atualizar outro usuário', metodo: 'PUT', rota: `/usuarios/${ctx.u2}`, auth: 'p1', body: { nome: 'TESTE Invasor' }, esperado: 403 });
  await req({ grupo: G.usr, titulo: 'Erro: excluir conta com registros vinculados', metodo: 'DELETE', rota: `/usuarios/${ctx.u3}`, auth: 'p3', esperado: 409 });
  r = await req({ grupo: G.usr, titulo: 'Cadastrar conta temporária', metodo: 'POST', rota: '/auth/register', body: { nome: 'TESTE Conta Temporaria', email: `teste.temp.${STAMP}@teste.com`, senha: 'Teste1234' }, esperado: 201 });
  ctx.u4 = r?.data?.id ?? r?.usuario?.id;
  r = await req({ grupo: G.usr, titulo: 'Login da conta temporária', metodo: 'POST', rota: '/auth/login', body: { email: `teste.temp.${STAMP}@teste.com`, senha: 'Teste1234' }, corpoDoc: { email: `teste.temp.${STAMP}@teste.com`, senha: '********' }, esperado: 200 });
  tokens.p4 = r?.token;
  await req({ grupo: G.usr, titulo: 'Erro: excluir conta de outra pessoa', metodo: 'DELETE', rota: `/usuarios/${ctx.u4}`, auth: 'p1', esperado: 403 });
  await req({ grupo: G.usr, titulo: 'Excluir a própria conta', metodo: 'DELETE', rota: `/usuarios/${ctx.u4}`, auth: 'p4', esperado: [200, 204] });

  // ---------- Dashboard ----------
  await req({ grupo: G.dash, titulo: 'Estatísticas (organizador)', metodo: 'GET', rota: '/dashboard/estatisticas', auth: 'org', esperado: 200 });
  await req({ grupo: G.dash, titulo: 'Eventos populares (organizador)', metodo: 'GET', rota: '/dashboard/eventos-populares', auth: 'org', esperado: 200 });
  await req({ grupo: G.dash, titulo: 'Erro: participante no dashboard', metodo: 'GET', rota: '/dashboard/estatisticas', auth: 'p1', esperado: 403 });

  // ---------- Upload (só se a rota existir) ----------
  if (process.env.TESTAR_UPLOAD) {
    const png = fs.readFileSync(new URL('./imagem-teste.png', import.meta.url));
    const fd = (campo = 'imagem', tipo = 'image/png', nome = 'teste.png', buf = png) => () => { const f = new FormData(); f.append(campo, new Blob([buf], { type: tipo }), nome); return f; };
    r = await req({ grupo: G.up, titulo: 'Upload da imagem do evento', metodo: 'POST', rota: `/uploads/eventos/${ctx.evt}`, rotaDoc: '/uploads/eventos/:id', auth: 'org', form: fd(), corpoDoc: 'multipart/form-data: imagem=teste.png', esperado: 200 });
    ctx.imgEvento = r?.data?.url;
    await req({ grupo: G.up, titulo: 'Upload da foto do local', metodo: 'POST', rota: `/uploads/locais/${ctx.loc}`, rotaDoc: '/uploads/locais/:id', auth: 'org', form: fd(), corpoDoc: 'multipart/form-data: imagem=teste.png', esperado: 200 });
    await req({ grupo: G.up, titulo: 'Upload da foto de perfil', metodo: 'POST', rota: '/uploads/perfil', auth: 'p1', form: fd(), corpoDoc: 'multipart/form-data: imagem=teste.png', esperado: 200 });
    await req({ grupo: G.up, titulo: 'Erro: arquivo que não é imagem', metodo: 'POST', rota: '/uploads/perfil', auth: 'p1', form: fd('imagem', 'text/plain', 'nota.txt', Buffer.from('ola')), corpoDoc: 'multipart/form-data: imagem=nota.txt (text/plain)', esperado: 400 });
    await req({ grupo: G.up, titulo: 'Erro: sem arquivo', metodo: 'POST', rota: '/uploads/perfil', auth: 'p1', form: () => new FormData(), corpoDoc: 'multipart/form-data vazio', esperado: 400 });
    await req({ grupo: G.up, titulo: 'Erro: participante enviando imagem de evento', metodo: 'POST', rota: `/uploads/eventos/${ctx.evt}`, rotaDoc: '/uploads/eventos/:id', auth: 'p1', form: fd(), corpoDoc: 'multipart/form-data: imagem=teste.png', esperado: 403 });
    await req({ grupo: G.up, titulo: 'Erro: upload sem token', metodo: 'POST', rota: '/uploads/perfil', form: fd(), corpoDoc: 'multipart/form-data: imagem=teste.png', esperado: 401 });
    await req({ grupo: G.up, titulo: 'Upload da imagem da categoria/modalidade', metodo: 'POST', rota: `/uploads/categorias/${ctx.cat}`, rotaDoc: '/uploads/categorias/:id', auth: 'org', form: fd(), corpoDoc: 'multipart/form-data: imagem=teste.png', esperado: 200 });
    await req({ grupo: G.up, titulo: 'Erro: participante enviando imagem de categoria', metodo: 'POST', rota: `/uploads/categorias/${ctx.cat}`, rotaDoc: '/uploads/categorias/:id', auth: 'p1', form: fd(), corpoDoc: 'multipart/form-data: imagem=teste.png', esperado: 403 });
    await req({ grupo: G.up, titulo: 'Erro: imagem de categoria inexistente', metodo: 'POST', rota: '/uploads/categorias/999999', rotaDoc: '/uploads/categorias/:id', auth: 'org', form: fd(), corpoDoc: 'multipart/form-data: imagem=teste.png', esperado: 404 });
    await req({ grupo: G.cat, titulo: 'Erro: categoria com cor fora do formato #RRGGBB', metodo: 'POST', rota: '/categorias', auth: 'org', body: { nome: `TESTE Cor ruim ${STAMP}`, cor: 'azul' }, esperado: 400 });
    if (ctx.imgEvento) {
      const t0 = performance.now(); const ri = await fetch(ctx.imgEvento);
      resultados.push({ id: `R${String(resultados.length + 1).padStart(3, '0')}`, grupo: G.up, titulo: 'Imagem pública acessível no Storage', metodo: 'GET', rota: '(URL pública do Supabase Storage)', url: ctx.imgEvento, auth: 'público', corpoEnviado: null, esperado: [200], status: ri.status, ok: ri.status === 200, ms: Math.round(performance.now() - t0), resposta: { contentType: ri.headers.get('content-type'), bytes: (await ri.arrayBuffer()).byteLength }, quando: new Date().toISOString() });
      console.log('IMG', ri.status);
    }
  }

  // ---------- Exclusões (fim do fluxo) ----------
  await req({ grupo: G.evt, titulo: 'Erro: excluir evento com inscritos', metodo: 'DELETE', rota: `/eventos/${ctx.evt}`, auth: 'org', esperado: 409 });
  await req({ grupo: G.evt, titulo: 'Excluir evento sem inscritos', metodo: 'DELETE', rota: `/eventos/${ctx.evt2}`, auth: 'org', esperado: [200, 204] });
  await req({ grupo: G.evt, titulo: 'Cancelar evento (notifica inscritos)', metodo: 'PATCH', rota: `/eventos/${ctx.evt}/cancelar`, auth: 'org', body: { motivo: 'TESTE cancelamento automático' }, esperado: 200 });
  await req({ grupo: G.evt, titulo: 'Erro: cancelar evento já cancelado', metodo: 'PATCH', rota: `/eventos/${ctx.evt}/cancelar`, auth: 'org', body: {}, esperado: 400 });
  await req({ grupo: G.evt, titulo: 'Erro: editar evento cancelado', metodo: 'PUT', rota: `/eventos/${ctx.evt}`, auth: 'org', body: evtBody(), esperado: 400 });
  await req({ grupo: G.ins, titulo: 'Erro: inscrever em evento cancelado', metodo: 'POST', rota: '/inscricoes', auth: 'p1', body: { eventoId: ctx.evt }, esperado: 400 });
  if (ctx.evtAgora) await req({ grupo: G.evt, titulo: 'Cancelar o evento de agora (limpeza)', metodo: 'PATCH', rota: `/eventos/${ctx.evtAgora}/cancelar`, rotaDoc: '/eventos/:id/cancelar', auth: 'org', body: { motivo: 'TESTE limpeza' }, esperado: 200 });
  await req({ grupo: G.cat, titulo: 'Erro: excluir categoria com eventos vinculados', metodo: 'DELETE', rota: `/categorias/${ctx.cat}`, auth: 'org', esperado: 409 });
  await req({ grupo: G.loc, titulo: 'Erro: excluir local com eventos vinculados', metodo: 'DELETE', rota: `/locais/${ctx.loc}`, auth: 'org', esperado: 409 });
  r = await req({ grupo: G.cat, titulo: 'Criar categoria temporária', metodo: 'POST', rota: '/categorias', auth: 'org', body: { nome: `TESTE Temporaria ${STAMP}` }, esperado: 201 });
  await req({ grupo: G.cat, titulo: 'Excluir categoria sem vínculos', metodo: 'DELETE', rota: `/categorias/${r?.data?.id}`, auth: 'org', esperado: [200, 204] });
  r = await req({ grupo: G.loc, titulo: 'Criar local temporário', metodo: 'POST', rota: '/locais', auth: 'org', body: { nome: `TESTE Local Temporario ${STAMP}`, endereco: 'Rua Temporária, 1', cidade: 'Valinhos', cep: '13270-000' }, esperado: 201 });
  await req({ grupo: G.loc, titulo: 'Excluir local sem vínculos', metodo: 'DELETE', rota: `/locais/${r?.data?.id}`, auth: 'org', esperado: [200, 204] });

  const resumo = { base: BASE, inicio: resultados[0]?.quando, fim: new Date().toISOString(), total: resultados.length, passou: resultados.filter((x) => x.ok).length, falhou: resultados.filter((x) => !x.ok).length, stamp: STAMP, ctx };
  fs.writeFileSync(SAIDA, JSON.stringify(mascarar({ resumo, resultados }), null, 2));
  console.log(JSON.stringify(resumo));
}

main().catch((e) => { console.error(e); fs.writeFileSync(SAIDA, JSON.stringify(mascarar({ erro: String(e), resultados }), null, 2)); process.exit(1); });
