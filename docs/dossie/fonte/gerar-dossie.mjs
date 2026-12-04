import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { GRUPOS, ROTAS } from '../docs-gen/catalogo.mjs';
import { PG, TURMA, PROFESSOR, GRUPO, RF, RNF, RN, HISTORIAS, DESC, PAGINAS, NOTION, PAPEIS, FICHAS } from './conteudo.mjs';

const BACK = '/workspace/esporte-comunidade/Projeto-Esporte-e-comunidade-backs';
const FRONT = '/workspace/esporte-comunidade/front-esporte-comunidade';
const ENTREGA = '/workspace/esporte-comunidade/entrega';
const T = '/workspace/esporte-comunidade/testes';
const OUT = `${T}/dossie/out`; fs.mkdirSync(OUT, { recursive: true });
const DIAG = `${BACK}/docs/diagramas`;
const SHOTS = `${ENTREGA}/manual-prints`;
const res = JSON.parse(fs.readFileSync(`${T}/fase3/producao.json`, 'utf8'));
const R = res.resultados, resumo = res.resumo;
const carga = JSON.parse(fs.readFileSync(`${T}/fase3/carga.json`, 'utf8'));
const a11y = JSON.parse(fs.readFileSync(`${T}/fase3/a11y.json`, 'utf8'));
const ovf = JSON.parse(fs.readFileSync(`${T}/fase3/overflow-360.json`, 'utf8'));
// Revalidação da versão 1.3 (04/12/2026): roteiro E2E no site da Vercel e checagens somente leitura na API em produção
const e2e = JSON.parse(fs.readFileSync(`${T}/v13/e2e-vercel.json`, 'utf8')).resultados;
const prodRO = JSON.parse(fs.readFileSync(`${T}/v13/prod-readonly.json`, 'utf8')).resultados;
const ovf13 = Object.fromEntries(e2e.filter((r) => r.nome.startsWith('360px')).map((r) => [r.nome.split(' ').pop(), parseInt(r.extra, 10)]));
const o13 = (rota, antigo) => (rota in ovf13 ? ovf13[rota] : antigo);
const EQUIPE = 'Pugiles';
const ALTERNATIVAS = '01 — Achados e perdidos; 14 — Gestão de eventos';
const SLIDES = 'Canva — apresentação “Esporte e Comunidade” (13 slides); link de visualização enviado no pacote de links';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dt = (iso) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });
const PROD = 'https://esporte-comunidade-api.onrender.com';
const FRONTURL = 'https://front-esporte-comunidade.vercel.app';
const FRONTRENDER = 'https://esporte-comunidade-front.onrender.com';
const BK = 'https://github.com/Thales971/Projeto-Esporte-e-comunidade-backs';
const FK = 'https://github.com/nunezada08/front-esporte-comunidade';

const tab = (cab, linhas, cls = 'grid', cru = false) => `<table class="${cls}"><thead><tr>${cab.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${linhas.map((l) => `<tr>${l.map((c) => `<td>${cru || String(c).includes('class="preencher"') ? c : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const tabx = (cab, linhas, cls) => tab(cab, linhas, cls, true); // células com HTML
const img = (f, cls = 'fig') => `<img class="${cls}" src="file://${f}">`;
const FIGMA = `${T}/dossie/figma`;
const proto = (arq, cap, cls = 'figalta') => `<div class="protitem">${img(`${FIGMA}/${arq}`, cls)}<div class="cap">${cap}</div></div>`;
const secoes = []; let corpo = '';
const h1 = (id, t) => { secoes.push({ n: 1, id, t }); corpo += `<h1 id="${id}">${t}</h1>`; };
const h2 = (id, t) => { secoes.push({ n: 2, id, t }); corpo += `<h2 id="${id}">${t}</h2>`; };
const p = (t) => { corpo += `<p>${t}</p>`; };
const add = (t) => { corpo += t; };
const aviso = (t) => { corpo += `<div class="aviso">${t}</div>`; };
const badge = (s) => { const c = /^(validado|implementado|atendido)/.test(s) ? 'ok' : /^(parcial|atendido \(com)/.test(s) ? 'parc' : 'no'; return `<span class="b ${c}">${esc(s)}</span>`; };

// ---- evidências da bateria ----
const idsDe = (metodoRota) => { const [m, ...r] = metodoRota.split(' '); const rota = r.join(' '); return R.filter((x) => x.metodo === m && x.rota === rota && x.ok).map((x) => x.id); };
const total = R.length, passou = R.filter((r) => r.ok).length, falhou = total - passou;
const porGrupo = GRUPOS.map((g) => { const c = R.filter((r) => r.grupo === g.nome); return { nome: g.nome, total: c.length, ok: c.filter((x) => x.ok).length }; });
const msMed = Math.round(R.reduce((a, r) => a + r.ms, 0) / total);

// ================= 1. IDENTIFICAÇÃO =================
h1('s1', '1. Identificação');
add(`<table class="kv">
<tr><th>Instituição</th><td>SENAI Valinhos</td></tr>
<tr><th>Curso</th><td>Técnico em Desenvolvimento de Sistemas</td></tr>
<tr><th>Desafio</th><td>Desafio Tech — “Da dor ao código” · Edição 2026</td></tr>
<tr><th>Tema escolhido</th><td>09 — Esporte e comunidade (produto: <b>ArenaPulse</b>)</td></tr>
<tr><th>Nome da equipe</th><td>${EQUIPE}</td></tr>
<tr><th>Temas alternativos considerados</th><td>${ALTERNATIVAS}</td></tr>
<tr><th>Integrantes</th><td>${GRUPO.map((g) => esc(g.nome)).join('; ')}</td></tr>
<tr><th>Turma</th><td>${esc(TURMA)}</td></tr>
<tr><th>Professor(a)</th><td>${esc(PROFESSOR)}</td></tr>
<tr><th>Ano</th><td>2026</td></tr>
<tr><th>Feira de projetos</th><td>Segunda-feira, 07/12/2026, das 13h às 16h, no SENAI Valinhos</td></tr>
<tr><th>Versão do dossiê</th><td>1.4 — gerado em ${dt(new Date().toISOString())} (horário de Brasília)</td></tr></table>`);
h2('s1-leg', 'Como ler este dossiê');
p('Este documento segue a estrutura de nove seções pedida no regulamento do desafio. Tudo o que pôde ser extraído do projeto real (código, banco, testes, histórico do Git, sistema publicado) já está preenchido, junto com a pesquisa, a gestão no Notion, os papéis, o teste de usabilidade, as fichas individuais e o protótipo em Figma informados pelo grupo. Na versão 1.3 entraram o nome da equipe (Pugiles), os temas alternativos, o endereço do front na Vercel, o link dos slides e a revalidação de 04/12/2026. Na versão 1.4 entraram o modo claro e escuro, o vídeo da página inicial tocando sozinho, a revisão de responsividade e áreas de toque, o teste de cadastrar e excluir (local e produção) e a correção da exclusão de local com reserva cancelada (seção 7.10). O que ainda depende do grupo (quem apresenta cada parte, vídeo opcional e aprovação formal do professor) permanece marcado com <span class="preencher">[PREENCHER PELO GRUPO]</span>.');
add(tab(['Marcação', 'Significado'], [['validado', 'Implementado e comprovado por teste (bateria em produção e/ou Jest).'], ['implementado', 'Existe e funciona, com evidência de execução.'], ['parcial', 'Existe, mas incompleto (explicado na linha).'], ['não disponível na tela', 'Existe e foi testado na API; ainda não tem tela no front-end.'], ['[PREENCHER PELO GRUPO]', 'Informação que ainda depende do grupo.']], 'grid small'));
h2('s1-links', 'Links do projeto');
add(tab(['Item', 'Endereço'], [['Aplicação (front-end, Vercel)', FRONTURL], ['Cópia do front-end (Render)', FRONTRENDER], ['API REST', `${PROD}/api`], ['Documentação interativa (Swagger)', `${PROD}/api-docs`], ['Health check', `${PROD}/health`], ['Repositório do back-end', BK], ['Repositório do front-end', FK], ['Banco de dados', 'Supabase — projeto crpnbayywurhplblnnfm (PostgreSQL 17 + Storage)'], ['Notion (espaço de equipe)', NOTION], ['Protótipo (Figma)', 'ArenaPulse — telas reproduzidas na seção 4.3 (o produto entregue chama-se Esporte e Comunidade)'], ['Slides da apresentação', SLIDES]], 'grid small'));

// ================= 2. DIAGNÓSTICO =================
h1('s2', '2. Diagnóstico');
h2('s2-prob', '2.1 Problema e justificativa');
p('<b>Dor (catálogo do desafio, tema 09):</b> organizadores têm dificuldade em reunir participantes e reservar atividades. No dia a dia de peladas, treinos e campeonatos amadores isso costuma acontecer por grupos de mensagens: ninguém sabe quantas vagas restam, quem confirmou, quem desistiu, quem está esperando e se a quadra está livre no horário.');
p('<b>Justificativa:</b> um sistema que concentre eventos, vagas, lista de espera, presença e reserva de quadra substitui a conversa dispersa por um fluxo único, com regras aplicadas pelo servidor (por exemplo, não vender a mesma vaga duas vezes e não reservar o mesmo horário duas vezes). A descrição acima parte do tema do catálogo e do que o produto resolve; as evidências de campo estão na seção 2.4.');
h2('s2-obj', '2.2 Objetivos');
add('<ul><li><b>Geral:</b> permitir que organizadores divulguem partidas e que a comunidade se inscreva, entre na fila quando lotar, confirme presença e reserve quadras.</li><li>Garantir consistência de vagas, fila e horários por regras no servidor e no banco.</li><li>Oferecer API documentada e testada, interface web responsiva publicada e dados de demonstração realistas.</li><li>Documentar o processo para que outra equipe consiga executar e manter a solução.</li></ul>');
h2('s2-pub', '2.3 Público-alvo');
add(tab(['Perfil', 'Necessidade', 'Como o sistema atende'], [['Atleta amador (papel PARTICIPANTE)', 'Achar partidas, garantir vaga, saber da fila, reservar quadra.', 'Minhas Atividades, Minha Partida, Espaços, Comunidade.'], ['Organizador de partidas (papel ORGANIZADOR)', 'Reunir gente, controlar vagas, presença e agenda das quadras.', 'Participantes (inscritos, fila, check-in), Espaços, regras na API.'], ['Gestor de quadra/espaço', 'Evitar conflito de horário e aproveitar a agenda.', 'Agenda por local, reserva com bloqueio de conflito, preço/hora.']], 'grid small'));
p('<i>Os perfis acima descrevem os papéis do sistema. A caracterização a partir das conversas do grupo está na seção 2.4.</i>');
h2('s2-ev', '2.4 Evidências de investigação e validação do escopo');
p('O regulamento pede pelo menos três entrevistas ou observações documentadas, com consentimento quando necessário e sem dados pessoais desnecessários. O grupo registrou cinco conversas informais (só primeiro nome e perfil), feitas em outubro e novembro de 2026, antes do início da implementação (27/11/2026).');
add(`<h3>Ficha de escolha do grupo</h3>` + tab(['Item da ficha', 'Preenchimento'], [['Nome da equipe e integrantes', `Integrantes: ${GRUPO.map((g) => g.nome).join(', ')}. Nome da equipe: ${EQUIPE}.`], ['Tema escolhido e duas alternativas', `Tema: 09 — Esporte e comunidade. Alternativas consideradas: ${ALTERNATIVAS}.`], ['Público-alvo e contexto do problema', 'Atletas amadores, organizadores de pelada e gestores de quadra, no dia a dia de grupos de mensagem (ver 2.1, 2.3 e as entrevistas abaixo).'], ['Evidências iniciais da dor (observação ou entrevistas)', 'Cinco conversas informais (seção 2.4): organização pelo WhatsApp, desistências de última hora, fila informal, conflito de horário na quadra e rateio pouco transparente.'], ['Proposta de solução e diferencial', 'Ver seção 3 (fluxo inscrição → lista de espera → check-in + reserva de quadra com bloqueio de conflitos).'], ['Fluxo principal do MVP e fora do escopo', 'Ver seção 3.1 (escopo) e 4.2 (fluxos).'], ['Tecnologias, riscos e divisão inicial de responsabilidades', 'Tecnologias: seção 5.1. Riscos principais: partida a frio no plano gratuito do Render, atraso na integração front/API e telas de criação de partida ficarem para depois do MVP. Divisão: seção 6.4.']], 'grid small'));
add('<h3>Registro das entrevistas / observações</h3>' + tabx(['#', 'Data', 'Perfil do entrevistado (sem dados pessoais)', 'Consentimento', 'Principais achados'], [
  ['1', '18/10/2026', 'Rafael, estudante, joga pelada no fim de semana', 'Verbal (registro anônimo, só primeiro nome e perfil)', 'O grupo de WhatsApp tem dezenas de pessoas e ninguém sabe quem confirmou. No dia faltam jogadores ou sobra gente na quadra. A conversa se perde no meio de figurinha e áudio.'],
  ['2', '22/10/2026', 'Camila, organizadora amadora de society (pelada semanal)', 'Verbal (registro anônimo, só primeiro nome e perfil)', 'Cobra presença no grupo e anota numa planilha. A “lista de espera” é conversa no privado: quando alguém desiste, ela avisa o próximo na mão. Reclama de quem confirma e não aparece.'],
  ['3', '29/10/2026', 'Marcos, dono de uma quadra society', 'Verbal (registro anônimo, só primeiro nome e perfil)', 'Reservas entram por WhatsApp e mensagem cruzada. Já ocorreu de dois times marcarem o mesmo horário. Dificuldade de enxergar buracos na agenda e de explicar o valor da hora.'],
  ['4', '05/11/2026', 'Fernanda, responsável por um adolescente que quer jogar', 'Verbal (registro anônimo, só primeiro nome e perfil)', 'Quer saber se a partida está confirmada, o horário, o local e quanto vai pagar, sem precisar perguntar no grupo. Pediu clareza de vagas e de valor antes de deslocar o filho.'],
  ['5', '12/11/2026', 'Thiago, atleta avulso que entra em partida de última hora', 'Verbal (registro anônimo, só primeiro nome e perfil)', 'Chega na quadra e está lotado, ou fica no “me avisa se rolar vaga” e ninguém avisa. Queria uma fila visível e um aviso quando a vaga abrir.'],
], 'grid mini'));
add(`<h3 class="nova">Síntese dos achados e prioridades do MVP</h3>
<p>As cinco conversas apontaram o mesmo padrão: a organização vive em grupos de mensagem, a confirmação é frágil, a fila é informal e a agenda da quadra não tem dono único. Isso justificou as prioridades <b>Alta</b> da seção 3:</p>
<ul>
<li><b>Cadastro, login e perfil (RF01, RF02, RF18)</b> — base para atleta e organizador usarem o mesmo sistema, inclusive com telefone, comum no dia a dia das peladas.</li>
<li><b>Eventos com vagas visíveis e inscrição (RF03–RF07, RF10)</b> — resposta à dor do Rafael e da Fernanda (saber se há vaga e se a partida está de pé).</li>
<li><b>Lista de espera com promoção automática e notificações (RF11, RF20)</b> — resposta à planilha da Camila e ao “me avisa se rolar vaga” do Thiago.</li>
<li><b>Check-in (RF12)</b> — resposta às desistências e aos no-shows relatados pela Camila.</li>
<li><b>Locais, agenda e reserva com bloqueio de conflito (RF09, RF19)</b> — resposta ao choque de horário e ao preço/hora relatados pelo Marcos; o valor aparece na reserva, mas pagamento online ficou fora do MVP.</li>
</ul>
<div class="junto"><p>Ficaram de fora do MVP, de propósito: pagamento, SMS, recuperação de senha e a rede social completa desenhada no protótipo (convites e grupos). A divisão do rateio entre atletas também não foi automatizada; o sistema só registra o valor da reserva.</p></div>`);

// ================= 3. ESPECIFICAÇÃO =================
h1('s3', '3. Especificação');
h2('s3-esc', '3.1 Escopo e exclusões');
add('<div class="duas"><div><h3>Incluído</h3><ul><li>Cadastro, login por e-mail ou telefone e perfil com foto.</li><li>Eventos: consulta pública, filtros, detalhe, criação, edição, cancelamento e exclusão (API e tela “Meus Eventos”).</li><li>Inscrição com controle de vagas, lista de espera com promoção automática, cancelamento e check-in.</li><li>Avaliações com presença confirmada.</li><li>Reserva de quadra com bloqueio de conflitos e cálculo de valor.</li><li>Notificações dentro do sistema (sino no cabeçalho).</li><li>Cadastro de modalidades e de locais pela tela do organizador.</li><li>Upload de imagens no Supabase Storage.</li><li>Painel de indicadores do organizador (API).</li></ul></div><div><h3>Fora do escopo desta versão</h3><ul><li>Pagamentos e reembolsos.</li><li>Notificações por SMS, e-mail ou push (inclui verificação por código via SMS).</li><li>Aplicativo mobile / PWA.</li><li>Papel de administrador (removido em 27/11/2026; as ações restritas ficam com o organizador).</li><li>Recuperação de senha por e-mail.</li><li>Tela do painel de indicadores do organizador e cancelamento de reserva pela tela (existem na API).</li></ul></div></div>');
aviso('Mudanças de escopo precisam de aprovação do professor. O quadro de controle de mudanças está na seção 6.6.');
h2('s3-rf', '3.2 Requisitos funcionais (RF)');
p('Prioridades: <b>Alta</b> = essencial ao fluxo principal; <b>Média</b> = administração ou complemento. A coluna “Situação” usa a nomenclatura do regulamento e separa a API (back-end) da interface (front-end). Os RF01–RF18 vêm da ERS do repositório (<code>docs/CRUD_SPECIFICATION.md</code>); RF19–RF23 foram acrescentados conforme o produto cresceu (reservas, notificações, upload, painel, perfil público).');
add(tabx(['ID', 'Ator', 'Requisito', 'Prior.', 'Critério de aceite', 'API', 'Interface'], RF.map((r) => [r[0], esc(r[1]), esc(r[2]), r[3], esc(r[4]), badge(r[8]), badge(r[9])]), 'grid mini'));
h2('s3-rnf', '3.3 Requisitos não funcionais (RNF)');
add(tabx(['ID', 'Tipo', 'Requisito verificável', 'Verificação e resultado', 'Situação'], RNF.map((r) => [r[0], r[1], esc(r[2]), esc(r[3]), badge(r[4])]), 'grid mini'));
h2('s3-rn', '3.4 Regras de negócio (RN)');
add(tab(['ID', 'Regra', 'Onde é garantida'], RN, 'grid mini'));
p('As regras estão implementadas em <code>src/models</code> e, quando possível, reforçadas por restrições do banco (UNIQUE, CHECK, EXCLUDE). Os testes que as cobrem estão em <code>docs/TEST_CASES.md</code>.');
h2('s3-hist', '3.5 Histórias de usuário e critérios de aceite');
add(tab(['História', 'Cenários de aceite (sucesso e falha)', 'Requisitos'], HISTORIAS, 'grid mini'));
h2('s3-rastr', '3.6 Matriz de rastreabilidade');
p(`Relaciona requisito → rota da API → página do front-end → testes → situação. Os identificadores <b>R###</b> são casos da bateria de testes contra produção (${dt(resumo.inicio)}); “Jest” indica o arquivo de teste automatizado em <code>tests/</code>.`);
const linhasR = RF.map((r) => { const ids = r[5].flatMap(idsDe); const lista = [...new Set(ids)].slice(0, 6).join(', ') + (ids.length > 6 ? ` +${ids.length - 6}` : ''); return [r[0], esc(r[5].join('; ')), esc(r[6]), `Jest: ${esc(r[7])}<br>Bateria: ${lista || '—'}`, badge(r[8]), badge(r[9])]; });
add(tabx(['Requisito', 'Rotas (implementação na API)', 'Página (front-end)', 'Testes', 'API', 'Interface'], linhasR, 'grid mini'));
add(tab(['Regra', 'Implementação / teste'], [['RN01, RN13, RN16', 'InscricaoModel — inscricoes.test.js, regras.test.js, robustez.test.js'], ['RN02, RN05', 'InscricaoModel (transação) — inscricoes.test.js, regras.test.js'], ['RN03, RN15', 'UNIQUE + InscricaoModel — inscricoes.test.js, robustez.test.js'], ['RN04, RN10', 'role/auth + models — eventos, inscricoes, usuarios, avaliacoes'], ['RN06, RN07', 'AvaliacaoModel — avaliacoes.test.js'], ['RN08, RN09', 'EventoModel — eventos.test.js'], ['RN11, RN19', 'EXCLUDE (GiST) — regras.test.js, reservas.test.js, banco.test.js'], ['RN12, RN14, RN17, RN18', 'EventoModel / InscricaoModel — regras.test.js, robustez.test.js'], ['RN20', 'authController — auth.test.js']], 'grid mini'));

// ================= 4. PROJETO =================
h1('s4', '4. Projeto');
h2('s4-uc', '4.1 Diagrama de casos de uso');
add(`<div class="figbox">${img(`${DIAG}/casos-de-uso.png`, 'figalta')}</div>`);
p('Casos de uso do organizador “Criar, editar e cancelar partidas”, “Gerenciar modalidades e locais” e “Ver painel” e do atleta “Avaliar partida” passaram a ter tela na versão 1.2 (Meus Eventos, Esportes, Espaços e Minhas Atividades); apenas o painel de indicadores segue só na API (ver 3.2). O papel de administrador foi removido do escopo.');
h2('s4-fl', '4.2 Fluxos principais (diagramas de atividades)');
add(`<h3>Inscrição, lista de espera e cancelamento</h3><div class="figbox">${img(`${DIAG}/atividade-inscricao.png`, 'figalta')}</div>`);
add(`<h3>Check-in do organizador</h3><div class="figbox">${img(`${DIAG}/atividade-checkin.png`, 'figalta')}</div>`);
add(`<h3>Reserva de quadra</h3><div class="figbox">${img(`${DIAG}/atividade-reserva.png`, 'figalta')}</div>`);
h2('s4-nav', '4.3 Fluxo de navegação, protótipo e identidade visual');
add(`<div class="figbox">${img(`${DIAG}/fluxo-navegacao.png`, 'figalta')}</div>`);
add(tab(['Rota', 'Página', 'Perfil', 'Função'], PAGINAS, 'grid mini'));
p('<b>Identidade visual e protótipo:</b> o grupo desenhou o produto no Figma com o nome <b>ArenaPulse</b>. O sistema entregue chama-se <b>Esporte e Comunidade</b> e segue o mesmo fluxo e a mesma paleta, com os ajustes de implementação descritos abaixo. Os campos do banco foram modelados a partir desse protótipo (há referências ao Figma nos comentários do <code>schema.prisma</code>).');
p('O design system do Figma fixou o verde primário <code>#10B981</code>, o azul de apoio <code>#2563EB</code>, o âmbar <code>#F59E0B</code> (alerta, fila e espera) e o cinza <code>#64748B</code>. Títulos no protótipo usam Plus Jakarta Sans; o texto, Inter. Botões primários, secundário, invertido e contornado, campo de busca e ícones de ação (editar, rótulo, excluir) completam o kit. Na interface publicada a paleta foi mantida (o verde dos botões também aparece como <code>#056839</code>/<code>#10B981</code>), com Tailwind CSS e ícones lucide-react e react-icons; as tipografias do Figma foram substituídas pelas fontes disponíveis na interface.');
p('Decisões de desenho que o produto herdou: dois papéis claros (atleta e organizador), vagas visíveis no card, botão de fila quando o evento lota, check-in e lista de espera no detalhe do organizador, agenda e reserva de quadra, e um toast ou faixa de “inscrição confirmada” depois da reserva da vaga. Funções desenhadas no protótipo e deixadas fora do MVP: assinatura “mensalista”, convite social, pagamento e a rede de amigos completa. A validação com o grupo está na seção 7.6.');
add(proto('ds-sistema-visual.png', 'Figura 4.3.1 — Design system do protótipo ArenaPulse no Figma: paleta (primária #10B981, secundária #2563EB, terciária #F59E0B, neutra #64748B), tipografia (Plus Jakarta Sans nos títulos e Inter no corpo) e componentes (botões, busca, ícones de ação).', 'ds'));
add(proto('login.png', 'Figura 4.3.2 — Tela de login do protótipo (Entrar / Criar conta), com escolha de perfil Organizador ou Atleta. No produto entregue o cadastro público cria conta de atleta; o organizador é preparado nos dados de demonstração, e o login aceita e-mail ou telefone.'));
add(proto('atleta-explorar.png', 'Figura 4.3.3 — Explorar e reservar atividades (visão do atleta): filtros por modalidade, local e data, cards com vagas e botões Inscrever-se ou Entrar na Lista de Espera, além do aviso de inscrição confirmada.'));
add(proto('atleta-atividades.png', 'Figura 4.3.4 — Minhas Atividades e partidas (atleta): próxima partida, confirmadas, fila de espera, concluídas e oportunidade de vaga liberada.'));
add(proto('atleta-inscricao.png', 'Figura 4.3.5 — Inscrição confirmada e detalhe da partida (atleta): faixa de confirmação, dados da quadra, mapa, regras e lista de atletas confirmados.'));
add(proto('atleta-espacos.png', 'Figura 4.3.6 — Espaços e quadras: lista de locais, preço por hora, horários livres e ação de reservar horário.'));
add(proto('atleta-comunidade.png', 'Figura 4.3.7 — Comunidade e amigos (protótipo): grupos, atletas da região e ranking. No produto entregue a página Comunidade concentra partidas abertas, organizadores e ranking, sem a rede social completa.'));
add(proto('atleta-perfil.png', 'Figura 4.3.8 — Perfil do atleta no protótipo (histórico, preferências e grupos). No produto entregue o perfil permite editar dados e a foto, sem assinatura mensalista.'));
add(proto('org-esportes.png', 'Figura 4.3.9 — Hub de modalidades (Esportes), visão do organizador: futebol, vôlei, basquete, corrida e beach tennis como entrada para filtrar espaços e partidas.'));
add(proto('org-participantes.png', 'Figura 4.3.10 — Detalhe do evento com participantes e lista de espera (organizador): check-in, promoção automática da fila e mapa do local.'));
add(proto('org-perfil.png', 'Figura 4.3.11 — Perfil do organizador no protótipo: eventos coordenados, espaços parceiros, avaliações e políticas. No produto entregue o perfil edita dados e foto; a gestão de inscritos fica na página Participantes.'));
p('<b>Telas do produto publicado acrescentadas na versão 1.2</b> (capturas do site em produção, em 03/12/2026):');
const tela = (arq, cap) => `<div class="protitem"><img class="fig" style="width:150mm" src="file://${T}/dossie/telas-v12/${arq}"><div class="cap">${cap}</div></div>`;
add(tela('meus-eventos.png', 'Figura 4.3.12 — Meus Eventos (organizador): criar, editar, cancelar e excluir partidas, com filtros Todos, Ativos, Finalizados e Cancelados (RF05–RF07). O sino do cabeçalho mostra as notificações.') + tela('sino.png', 'Figura 4.3.13 — Sino de notificações aberto no cabeçalho, com contador de não lidas e “Marcar todas como lidas” (RF20).') + tela('nova-modalidade.png', 'Figura 4.3.14 — Janela “Nova modalidade” na página Esportes do organizador (RF08).') + tela('novo-local.png', 'Figura 4.3.15 — Cadastro de local na página Espaços do organizador (RF09).') + tela('evento-cancelado.png', 'Figura 4.3.16 — Evento cancelado: ao cancelar, o organizador informa o motivo e os inscritos e a fila são avisados; no filtro “Cancelados” o evento não tem mais Editar nem Cancelar.') + tela('na-fila.png', 'Figura 4.3.17 — Minhas Atividades (atleta): partida “Na fila de espera” com o botão “Sair da lista de espera” (RF11).') + tela('404.png', 'Figura 4.3.18 — Página 404 para endereços inexistentes.'));
h2('s4-der', '4.4 Modelo de dados (DER)');
p('Diagrama gerado a partir do banco real (PostgreSQL no Supabase): 9 tabelas, chaves primárias e estrangeiras com cardinalidades. Arquivos editáveis: <code>docs/der.svg</code>, <code>docs/der.png</code> e <code>docs/DER.md</code> (Mermaid).');
add(`<div class="figbox">${img(`${BACK}/docs/der.png`, 'figalta')}</div>`);
add('<h3>Regras garantidas pelo próprio banco</h3><ul><li><b>UNIQUE:</b> e-mail e telefone de usuários, nome de categoria, (evento, usuário) em inscrições, avaliações e fila, (evento, posição) na fila (adiada até o fim da transação).</li><li><b>EXCLUDE (GiST):</b> sem eventos sobrepostos no mesmo local; sem reservas sobrepostas na mesma quadra.</li><li><b>CHECK:</b> e-mail em minúsculas, tamanhos de texto, cor #RRGGBB, nota 1–5, vagas entre 0 e o total, preço ≥ 0, datas de cancelamento coerentes com o status.</li><li><b>ON DELETE:</b> filhos de um evento em cascata; usuários, locais e categorias com histórico não podem ser apagados (RESTRICT).</li><li><b>Índices</b> em todas as chaves estrangeiras e nos filtros; gatilho de <code>atualizadoEm</code>; <b>RLS</b> ligado em todas as tabelas, bloqueando <code>anon</code> e <code>authenticated</code> na API REST do Supabase (só a API Node acessa os dados).</li></ul>');
h2('s4-dic', '4.5 Dicionário de dados');
{
  const sc = fs.readFileSync(`${BACK}/prisma/schema.prisma`, 'utf8');
  const enums = [...sc.matchAll(/^enum (\w+) \{([^}]*)\}/gm)].map((m) => m[1]);
  const modelos = [...sc.matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm)];
  for (const m of modelos) {
    const corpoM = m[2]; const tabela = (corpoM.match(/@@map\("(\w+)"\)/) || [])[1];
    const linhas = [];
    for (const ln of corpoM.split('\n')) {
      const t = ln.trim(); if (!t || t.startsWith('//') || t.startsWith('@@')) continue;
      const mm = t.match(/^(\w+)\s+([\w\[\]]+)(\?)?\s*(.*)$/); if (!mm) continue;
      const [, nome, tipo, opc, resto] = mm;
      if (/@relation/.test(resto) || /^[A-Z]/.test(tipo.replace(/\[\]/g, '')) && !enums.includes(tipo.replace(/\[\]/g, '')) && !['String', 'Int', 'Boolean', 'DateTime', 'Decimal', 'Float'].includes(tipo.replace(/\[\]/g, ''))) continue;
      const restr = [];
      if (/@id/.test(resto)) restr.push('PK'); if (/@unique/.test(resto)) restr.push('único');
      if (!opc && !/@id/.test(resto)) restr.push('obrigatório');
      const def = resto.match(/@default\(([^)]*\)?)\)/); if (def && !/autoincrement/.test(def[1])) restr.push('padrão ' + def[1].replace(/"/g, ''));
      if (/Fk|Id$/.test(nome) && nome !== 'id' && !/canceladaPorId/.test(nome) ) restr.push('FK');
      if (nome === 'canceladaPorId') restr.push('FK (SET NULL)');
      const tipoPg = { String: 'texto', Int: 'inteiro', Boolean: 'booleano', DateTime: 'data/hora', Decimal: 'decimal(10,2)' }[tipo.replace(/\[\]/g, '')] || `enum ${tipo}`;
      linhas.push([nome, tipoPg + (tipo.includes('[]') ? '[]' : ''), restr.join(', ') || '—', DESC[`${tabela}.${nome}`] || DESC[nome] || '']);
    }
    add(`<h3>Tabela <code>${tabela}</code> <span class="mut">(modelo ${m[1]})</span></h3>` + tab(['Coluna', 'Tipo', 'Restrições', 'Descrição'], linhas, 'grid mini'));
  }
  add('<p>Enumerações: <b>Role</b> (ORGANIZADOR, PARTICIPANTE); <b>EventStatus</b> (ATIVO, CANCELADO, FINALIZADO); <b>InscricaoStatus</b> (CONFIRMADO, CANCELADO, PRESENTE); <b>OrigemInscricao</b> (DIRETA, LISTA_ESPERA); <b>Genero</b> (MISTO, FEMININO, MASCULINO); <b>Nivel</b> (LIVRE, INICIANTE, INTERMEDIARIO, AVANCADO); <b>Vinculo</b> (MENSALISTA, AVULSO); <b>ReservaStatus</b> (PENDENTE, CONFIRMADA, CANCELADA); <b>TipoNotificacao</b> (INSCRICAO_CONFIRMADA, LISTA_ESPERA, PROMOVIDO_DA_FILA, INSCRICAO_CANCELADA, EVENTO_CANCELADO). As restrições CHECK, EXCLUDE, a unicidade da posição na fila e o RLS estão nas migrations <code>2_checks_e_rls</code> e <code>3_robustez</code>.</p>');
}
h2('s4-arq', '4.6 Arquitetura');
add(`<div class="figbox">${img(`${DIAG}/arquitetura.png`, 'figlarga')}</div>`);
add(tab(['Camada', 'Tecnologia', 'Hospedagem'], [['Interface', 'React 19 + Vite 8, Tailwind CSS 4, react-router-dom, zod, lucide-react, react-icons; chamadas com fetch', 'Render — Static Site (com regra de rewrite /* → /index.html)'], ['API', 'Node.js + Express 5; Prisma ORM; JWT; bcryptjs; Zod; express-rate-limit; multer + sharp; Swagger', 'Render — Web Service (plano gratuito)'], ['Banco', 'PostgreSQL 17 (pooler pgbouncer na porta 6543; DIRECT_URL na 5432 para migrations)', 'Supabase'], ['Imagens', 'Supabase Storage — bucket público “imagens” (até 5 MB; convertidas para WebP)', 'Supabase']], 'grid small'));

// ================= 5. DESENVOLVIMENTO =================
h1('s5', '5. Desenvolvimento');
h2('s5-tec', '5.1 Tecnologias e organização MVC');
add('<pre>Projeto-Esporte-e-comunidade-backs/\n├── prisma/            schema.prisma, migrations/ (0_init … 4_login_telefone), seeds\n├── src/\n│   ├── app.js / server.js\n│   ├── routes/        rotas + documentação Swagger (authRoutes, eventoRoutes, …)\n│   ├── controllers/   recebem a requisição, chamam o model e respondem\n│   ├── models/        regras de negócio e acesso ao banco (Prisma)\n│   └── lib/           middlewares (auth, role, validate, rateLimit, fileGate,\n│                      errorHandler), helpers e serviços (prismaClient, storage)\n├── tests/             Jest + Supertest (13 arquivos)\n├── scripts/           testes-api/ (bateria real), verificar-regras.sql\n└── docs/              ERS, DER, diagramas, Postman/Insomnia, relatório de testes\n\nfront-esporte-comunidade/\n├── src/pages/         Atleta/ e Organizador/ + Login\n├── src/components/    Header, SideBar, Footer, Layout, RotaProtegida, ui/\n└── src/services/      api.js (fetch + token), authService.js, esporteService.js</pre>');
h2('s5-dec', '5.2 Decisões técnicas e justificativas');
add(tab(['Decisão', 'Justificativa'], [['Prisma ORM com migrations versionadas', 'Consultas parametrizadas (segurança), esquema versionado e reproduzível (scripts de criação) e tipos consistentes.'], ['Regras no servidor e também no banco (UNIQUE, CHECK, EXCLUDE)', 'A API impede a operação mesmo que a interface permita a tentativa; o banco protege contra concorrência (duas requisições simultâneas).'], ['JWT + papéis (ORGANIZADOR/PARTICIPANTE) e bcrypt', 'Autenticação sem estado e senhas sempre em hash; autorização por papel e por dono do recurso.'], ['Zod para validar entradas', 'Mensagens de erro claras (400) e nenhum registro inválido gravado.'], ['Lista de espera com promoção em transação', 'Evita liberar ou consumir a mesma vaga duas vezes (RNF05).'], ['Supabase (Postgres + Storage) via pooler', 'Banco gerenciado, acessível por IPv4 no Render; imagens em bucket público com URL estável.'], ['Login por e-mail ou telefone; SMS fora do escopo', 'Telefone + senha atende a demonstração; verificação por SMS exige provedor pago.'], ['Front só com Tailwind, zod, react-icons, react-router-dom e lucide-react (e fetch)', 'Regra do grupo para manter o código enxuto e explicável; sem axios.'], ['Render (gratuito) para API e front', 'Deploy contínuo a partir do GitHub; limitação conhecida: “partida a frio” de 30–60 s.']], 'grid small'));
h2('s5-sql', '5.3 Scripts SQL (migrations)');
add(tab(['Migration', 'Conteúdo'], [['0_init', 'Tabelas base, enums, chaves e índices.'], ['1_reservas', 'Tabela de reservas de quadra.'], ['2_checks_e_rls', 'Restrições CHECK e RLS nas tabelas públicas.'], ['3_robustez', 'EXCLUDE (btree_gist), UNIQUE deferível da fila, gatilhos de atualizadoEm, índices e FKs.'], ['4_login_telefone', 'Telefone único para o login por telefone.']], 'grid small') + '<p>Execução: <code>npx prisma migrate deploy</code> e <code>npx prisma db seed</code> (seed idempotente: 15 modalidades, 17 locais, 44 usuários, 50 eventos, ~420 inscrições com check-ins, avaliações, reservas e notificações, todos com imagem). Conferência das regras por SQL em <code>scripts/verificar-regras.sql</code>.</p>');
h2('s5-api', '5.4 Documentação REST');
p(`Documentação interativa em <code>${PROD}/api-docs</code> (Swagger), documentação de erros e códigos HTTP em <code>docs/API_DOCUMENTATION.md</code>, coleção <b>Insomnia</b> em <code>docs/insomnia/arenapulse-api.insomnia.json</code> e coleção <b>Postman v2.1</b> com ambientes Local e Produção em <code>docs/postman/</code>. O relatório completo (cada rota com parâmetros, exemplos de requisição/resposta e resultado real) é o PDF “Relatório de testes da API”. Padrão de respostas: 201 criação, 200 consulta/atualização, 400 validação, 401 autenticação, 403 autorização, 404 não encontrado, 409 conflito, 429 limite de tentativas.`);
add(tab(['Método e rota', 'Grupo', 'Acesso'], ROTAS.filter((r) => !r.k.includes('rota-que-nao-existe') && !r.k.startsWith('GET (URL')).map((r) => [r.k, r.g, (r.auth || '').replace('Token JWT — ', 'JWT, ').replace('Pública (sem token)', 'pública')]), 'grid mini'));

// ================= 6. GESTÃO =================
h1('s6', '6. Gestão');
aviso('O regulamento cita Scrum e um quadro no estilo Trello. O grupo organizou o trabalho no <b>Notion</b>, com quadro kanban, sprints semanais e as cerimônias abaixo. O que veio do GitHub (commits, PRs, histórico) complementa esses registros.');
h2('s6-bk', '6.1 Backlog do produto');
add(tabx(['ID', 'Item (requisito)', 'Prioridade', 'Situação na API', 'Situação na interface', 'Item no Notion'], RF.map((r) => [r[0], esc(r[2]), r[3], badge(r[8]), badge(r[9]), esc(r[0])]), 'grid mini'));
h2('s6-trello', '6.2 Quadro Notion');
p('Em vez de um quadro no Trello, a equipe usou o espaço de equipe no Notion (Página inicial do espaço de equipe), organizado por Vitor Nunes. O quadro não é um link público; o professor pode ser convidado pelo endereço abaixo.');
add(tabx(['Item', 'Preenchimento'], [
  ['Link do espaço de equipe', `<a href="${NOTION}">${esc(NOTION)}</a>`],
  ['Listas do kanban', 'Backlog · A fazer · Em andamento · Em revisão/teste · Concluído.'],
  ['Conteúdo de cada card', 'ID do requisito (RF), descrição curta, responsável, colaboradores, prazo da sprint, critérios de aceite e vínculo com o commit ou a pull request quando a tarefa era concluída.'],
  ['Como o quadro era usado', 'Itens saíam do backlog para “A fazer” no planejamento da sprint, passavam a “Em andamento” durante o trabalho, iam para “Em revisão/teste” na abertura da PR e só entravam em “Concluído” depois do merge e de um teste rápido no fluxo correspondente.'],
], 'grid small'));
h2('s6-scrum', '6.3 Registros Scrum');
add(tabx(['Sprint', 'Objetivo', 'Período', 'Planejamento', 'Revisão', 'Retrospectiva'], [
  ['Sprint 1', 'Fundamentar a API e o banco: autenticação, eventos, inscrição, check-in e primeiras regras.', '24/11 a 30/11/2026', 'Priorizar RF01–RF12 e o esquema do banco. Primeiro commit do back em 27/11.', 'API inicial com cadastro, login, eventos e inscrição; papel ADMIN removido do escopo.', 'Combinar models (MVC) e escrever testes junto com a regra, não só no fim.'],
  ['Sprint 2', 'Subir o front, integrar à API, reservas de quadra, imagens e login por telefone.', '01/12 a 03/12/2026', 'Primeiro commit do front já havia saído em 30/11; a sprint fechou a ligação com a API sem refazer o layout dos colegas.', 'Páginas do atleta e do organizador conectadas; Storage, reservas e login por e-mail ou telefone na main.', 'Testar no sistema publicado, não só na máquina de cada um; o deploy precisa acompanhar a main.'],
  ['Sprint 3', 'Documentação de entrega, bateria em produção e preparação da feira.', '04/12 a 07/12/2026', 'Fechar dossiê, manual, README e o roteiro de demonstração.', 'Documentos gerados e teste de usabilidade feito pelo grupo (seção 7.6). A feira é em 07/12.', 'Levar um vídeo de reserva da demo e um plano se o Render estiver “frio”.'],
], 'grid mini'));
add(tabx(['Data', 'Tipo', 'Participantes', 'Decisões', 'Impedimentos', 'Ações de melhoria'], [
  ['24/11/2026', 'Planejamento (Sprint 1)', 'O grupo', 'Começar pelo back e pelo banco; tema 09 confirmado.', 'Prazo curto até a feira.', 'Dividir API, banco e (em seguida) as telas.'],
  ['30/11/2026', 'Revisão e planejamento (Sprints 1–2)', 'O grupo', 'Abrir o front em paralelo (login, header, páginas do atleta e do organizador) e integrar à API na sprint seguinte.', 'Front e back ainda desconectados.', 'Não refazer o visual das telas dos colegas na integração.'],
  ['03/12/2026', 'Revisão (Sprint 2) e retrospectiva', 'O grupo', 'Publicar API e front a partir da main; incluir login por telefone e contas de demonstração.', 'A API publicada ainda apontava para uma branch antiga e o login por telefone falhava em produção.', 'Mudar o serviço do Render para a main e repetir a bateria.'],
  ['04/12/2026', 'Planejamento (Sprint 3)', 'O grupo', 'Fechar dossiê, manual e teste de usabilidade interno; preparar a feira.', 'Telas de criar partida, overflow em 360 px e o link “Esqueceu a senha?” ainda abertos.', 'Registrar as pendências em 7.7 e 9.3; não bloquear a documentação.'],
], 'grid mini'));
p(`Linha do tempo do repositório (para apoiar os registros): primeiro commit do back em 27/11/2026 09:24; primeiro commit do front em 30/11/2026 11:06; back-end com 23 pull requests e front-end com 13 pull requests integrados à <code>main</code> até 03/12/2026. Horários em Brasília.`);
h2('s6-pap', '6.4 Matriz de responsabilidades');
add(tabx(['Integrante', 'Conta GitHub (pelos commits)', 'Papel principal', 'Responsabilidades', 'Substituto'], PAPEIS.map((r) => r.map(esc)), 'grid small'));
p('Papéis de referência do regulamento (combinados, porque a equipe tem seis pessoas): as decisões de produto foram tomadas em conjunto; Vitor Nunes organizou o quadro no Notion (facilitação das sprints); Thales concentrou banco, integração e documentação; Vitor Boehm concentrou a API e as regras de negócio; Vitor Nunes, Henrico, Lucas e Kaike dividiram o front (Nunes também o design); Lucas e Kaike também atuaram no back. Todos revisam código, testam e documentam.');
h2('s6-ind', '6.5 Evidências individuais');
p('Commits não-merge por autor em todas as branches (levantamento do Git em 03/12/2026). Os nomes de autor no Git aparecem como configurados em cada máquina (Thales971, Victor Boehm, nunezada08, lucas, Henrico, kaikez) e correspondem aos integrantes da tabela.');
add(tabx(['Integrante', 'Commits no back-end', 'Commits no front-end', 'Tarefas, PRs e itens no Notion', 'Ajuda prestada', 'Participação nas reuniões e na feira'], GRUPO.map((g, i) => [esc(g.nome), g.backs, g.front, esc(FICHAS[i][1]), esc(FICHAS[i][2]), esc(FICHAS[i][3])]), 'grid mini'));
add('<h3>Ficha individual (o que cada um aprendeu ou onde travou)</h3>' + tab(['Integrante', 'Relato'], FICHAS.map((f) => [f[0], f[4]]), 'grid small'));
add(tab(['Exemplos reais de contribuição (back-end)', 'Autor'], [['Validações, tratamento de erros, regras de inscrição/check-in e testes de lista de espera', 'Victor Boehm'], ['CRUD de avaliações (consulta, atualização, exclusão)', 'kaikez'], ['Correções de testes e do servidor', 'lucas'], ['Camada de models (MVC), migrations, notificações, reservas, banco robusto, Storage, login por telefone, documentação', 'Thales971']], 'grid mini'));
h2('s6-mud', '6.6 Controle de mudanças');
p('Histórico levantado do Git. A coluna de aprovação do professor deve ser preenchida pelo grupo.');
add(tabx(['Data', 'Requisito afetado', 'Mudança e motivo', 'Impacto', 'Responsável', 'Aprovação do professor'], [
  ['27/11/2026', 'Papéis', 'Remoção do papel ADMIN; ações restritas passam ao ORGANIZADOR. Simplifica permissões do MVP.', 'ERS antiga cita “administrador”; API usa ORGANIZADOR.', 'Victor Boehm', PG],
  ['27–28/11/2026', 'RF01–RF18', 'Primeiras versões da API (inscrição, check-in, avaliações) e camada de models (MVC).', 'Base do back-end.', 'Thales971, Victor Boehm, kaikez, lucas', PG],
  ['29/11/2026', 'RF11, RF20, RN12', 'Lista de espera, notificações e cancelamento de evento com notificação de inscritos.', 'Novos requisitos e regras.', 'Thales971', PG],
  ['30/11/2026', 'Front-end', 'Início do front (login, header, footer, sidebar) e páginas do atleta e do organizador.', 'Interface criada em paralelo ao back.', 'Vitor Nunes, Henrico, Kaike, Lucas', PG],
  ['01/12/2026', 'RF19, RN19', 'Reservas de quadra, filtros novos e upload de imagens para o Supabase Storage.', 'Novos requisitos (RF19, RF21).', 'Thales971', PG],
  ['01/12/2026', 'Banco', 'Migration de robustez (EXCLUDE, CHECK, RLS), seed completo com imagens e DER.', 'Banco com regras próprias.', 'Thales971', PG],
  ['01/12/2026', 'Front-end', 'Conexão das páginas à API real (login, atividades, espaços, participantes, perfil) sem alterar o layout dos colegas.', 'Fluxos principais integrados.', 'Thales971', PG],
  ['01/12/2026', 'RF02', 'Login por e-mail ou telefone (PR #23 back / #13 front); contas de demonstração.', 'RF02 ampliado; SMS fora do escopo.', 'Thales971', PG],
  ['03/12/2026', 'RF05–RF09, RF11, RF15, RF20', 'Telas de criar/editar/cancelar partida, modalidades e locais, sino de notificações, sair da fila e avaliar partida; reserva bloqueia criação de evento no mesmo horário; 404 e idioma pt-BR (PRs #24 a #26 back / #16 front).', 'Requisitos que só existiam na API ganharam tela.', 'Thales971', PG],
  ['03/12/2026', 'Documentação', 'Dossiê, manual do usuário, README do front, diagramas e plano de apresentação.', 'Entrega final.', 'Thales971', PG],
  ['04/12/2026', 'RNF01, RNF06', 'Front publicado na Vercel com página inicial (vídeo e partidas sem login) e login em /entrar; CORS liberado para a Vercel; caractere nulo responde 400; detalhe público sem e-mail do organizador (PRs #29 a #31 back / #17 a #30 front).', 'Endereço principal do front muda para a Vercel.', 'Thales971, Victor Boehm, Vitor Nunes', PG],
], 'grid mini'));
corpo += '<div class="nova"></div>';
h2('s6-pr', '6.7 Pull requests integrados (GitHub)');
add(tab(['Repositório', 'PRs mesclados na main', 'Período'], [['Back-end (Thales971/Projeto-Esporte-e-comunidade-backs)', '#1 a #31 (branches boehm-v1, boehm-v2, lucas-1, kaike-v01, kaike-v02, thales-v1, swagger, melhorias-final, login-por-telefone, seed, docs, ajustes-feira, fix/cors-vercel, fix/caractere-nulo, fix/email-organizador)', '27/11 a 04/12/2026'], ['Front-end (nunezada08/front-esporte-comunidade)', '#1 a #32 (branches cria-components, SideBar, kaike-v1, Thalesv1, info-atleta, espacosOrganizador, minhasAtividadesAtleta, kaike-v2, ThalesV3, melhorias-final, login-telefone-e-foto, ajustes-feira, boehm-v1, feat/modo-escuro, feat/tela-inicial-video, fix/vercel-rotas, fix/entrar-logado, feat/partidas-sem-login, fix/video-toca-sozinho)', '30/11 a 04/12/2026']], 'grid small') + '<div class="junto"><p>A revisão entre colegas aconteceu pelas pull requests nos dois repositórios: cada entrega ia para uma branch, abria uma PR e só entrava na <code>main</code> depois da revisão de quem mantém o repositório. Comentários pontuais ficam no histórico do GitHub de cada PR (back #1 a #26 e front #1 a #16, já mescladas na data desta versão).</p></div>');

// ================= 7. QUALIDADE =================
h1('s7', '7. Qualidade');
h2('s7-plano', '7.1 Plano de testes');
p(`Três camadas: <b>(1)</b> testes automatizados de API com Jest + Supertest em banco exclusivo (15 arquivos: auth, usuarios, categoria, locais, eventos, inscricoes, avaliacoes, reservas, filtros, regras, robustez, uploads, banco, painel-e-conta, cors; última execução em 04/12/2026: <b>160 de 160 aprovados</b>, contra 145 na versão 1.2 — as PRs #29 a #31 acrescentaram CORS da Vercel, caractere nulo respondendo 400 e o detalhe público sem e-mail do organizador); <b>(2)</b> bateria de ${total} requisições reais contra a API publicada (script <code>scripts/testes-api/run-tests.mjs</code>); <b>(3)</b> verificações do front-end publicado (Playwright, em 03/12/2026: <code>e2e_login.py</code> 33 de 33 — e-mail, telefone, senha errada e foto de perfil; <code>e2e_eventos.py</code> 26 de 26 — criar, editar, inscrever e excluir partidas; <code>e2e_novidades.py</code> 21 de 21 — sino, sair da fila, 404, sessão vencida, modalidades, locais e cancelamento; mais a medição em 360 px e de acessibilidade).`);
h2('s7-res', '7.2 Resultados da bateria em produção');
add(`<div class="cards"><div class="card"><span>${total}</span>requisições</div><div class="card ${falhou ? 'bad' : 'ok'}"><span>${passou}</span>com o resultado esperado</div><div class="card ${falhou ? 'bad' : 'ok'}"><span>${falhou}</span>falhas</div><div class="card"><span>${msMed} ms</span>tempo médio</div></div>`);
p(`Execução em ${dt(resumo.inicio)} contra <code>${PROD}/api</code> (horário de Brasília). Tokens e senhas são mascarados no relatório.`);
add(tab(['Grupo de rotas', 'Casos', 'Aprovados'], porGrupo.map((g) => [g.nome, g.total, g.ok]), 'grid small'));
if (falhou) add('<div class="aviso"><b>Casos que não passaram nesta execução:</b><ul>' + R.filter((r) => !r.ok).map((r) => `<li>${r.id} — ${esc(r.titulo)}: esperado ${r.esperado.join('/')}, recebido ${r.status}</li>`).join('') + '</ul></div>');
h2('s7-casos', '7.3 Casos de teste relevantes (T01 em diante)');
p('Fluxos felizes, entradas inválidas, registros inexistentes, violações de regra, permissões e persistência. “Evidência” é o identificador do caso no relatório completo (PDF) e no JSON de resultados. A coluna “Responsável” deve ser preenchida pelo grupo.');
const pick = [['Cadastrar com dados válidos', /^Cadastro de participante$/], ['Enviar campo obrigatório inválido (cadastro)', /^Erro: cadastro sem/i], ['Login com e-mail e senha corretos', /^Login do participante$/], ['Login por telefone (conta de demonstração)', /por telefone$/], ['Login com senha errada', /^Erro: senha errada$/], ['Acessar rota protegida sem token', /^Erro: sem token$/], ['Buscar ID inexistente', /Erro: evento inexistente/], ['Participante tenta criar evento (permissão)', /Erro: participante não pode criar evento/], ['Evento com data no passado', /Erro: data no passado/], ['Choque de horário no mesmo local (regra)', /Erro: choque de horário/], ['Vagas acima da capacidade (regra)', /Erro: vagas acima/], ['Inscrição com vaga disponível', /^Inscrever/], ['Inscrição duplicada', /duplicad|já inscrito/i], ['Entrar na lista de espera (evento lotado)', /Voltar para a lista de espera|lista de espera/], ['Cancelar inscrição promove o 1º da fila', /promove o 1º da fila/], ['Check-in dentro da janela', /Check-in de participante \(janela aberta\)/], ['Check-in fora da janela', /Erro: check-in fora da janela/], ['Avaliar sem presença', /Erro: avaliar sem/i], ['Reserva de quadra válida', /^Criar reserva|^Reservar/i], ['Reserva em horário já ocupado', /Erro: reserva.*(conflito|ocupad|sobrep)/i], ['Excluir evento com inscritos', /Erro: excluir evento com inscritos/], ['Upload de imagem para o Storage', /Upload.*(perfil|evento)|enviar imagem/i], ['Criar evento sobre uma reserva da quadra (regra)', /Erro: evento sobre uma reserva/], ['Agenda do local mostra a reserva como ocupada', /^Agenda do local mostra a reserva/]];
const linhasT = []; let n = 1;
for (const [acao, re] of pick) { const c = R.find((x) => re.test(x.titulo)); if (!c) continue; linhasT.push([`T${String(n++).padStart(2, '0')}`, acao, `${c.metodo} ${c.rota}`, c.esperado.join(' ou '), String(c.status), c.ok ? 'Passou' : 'Falhou', c.id, 'Bateria em produção (execução: Thales, 03/12/2026)']); }
add(tabx(['Caso', 'Ação', 'Rota', 'Esperado', 'Obtido', 'Status', 'Evidência', 'Responsável'], linhasT.map((l) => l.map((x, i) => (i === 5 ? `<b class="${x === 'Passou' ? 'okt' : 'bad'}">${x}</b>` : esc(x === PG ? '@@PG@@' : x)).replace('@@PG@@', PG))), 'grid mini'));
h2('s7-carga', '7.4 Desempenho (RNF03)');
add(tab(['Item', 'Valor'], [['Ambiente', 'API em produção (Render plano gratuito) a partir da mesma rede em que a bateria foi executada'], ['Rota', 'GET /api/eventos?page=1&limit=10'], ['Carga', `${carga.simultaneas} requisições simultâneas × ${carga.rodadas} rodadas = ${carga.total} requisições (após uma requisição de aquecimento)`], ['Erros', String(carga.erros)], ['Mediana (p50)', `${carga.p50_ms} ms`], ['Percentil 95 (p95)', `${carga.p95_ms} ms (meta: até 2000 ms)`], ['Máximo', `${carga.max_ms} ms`], ['Data/hora', dt(carga.quando)]], 'grid small') + `<p><b>Resultado:</b> ${carga.p95_ms <= 2000 ? 'meta atendida' : 'meta não atendida'}. Os números dependem do plano gratuito e da rede; repita o teste no dia da feira (script <code>testes/fase3/carga.mjs</code> no repositório de apoio do grupo).</p>`);
h2('s7-usa', '7.5 Responsividade e acessibilidade (RNF02 e RNF04)');
const linhasO = [['Página inicial', o13('/', 0)], ['Login', o13('/entrar', ovf['login-360'])], ['Minhas Atividades', o13('/atleta/atividades', ovf['01-atleta-atividades-360'])], ['Minha Partida', ovf['02-atleta-quadra-360']], ['Espaços (atleta)', o13('/atleta/espacos', ovf['03-atleta-espacos-360'])], ['Comunidade', o13('/atleta/comunidades', ovf['04-atleta-comunidades-360'])], ['Perfil (atleta)', o13('/atleta/perfil', ovf['05-atleta-perfil-360'])], ['Esportes (organizador)', o13('/organizador/esportes', ovf['06-org-esportes-360'])], ['Participantes (organizador)', o13('/organizador/participantes', ovf['08-org-participantes-360'])], ['Espaços (organizador)', o13('/organizador/espacos', ovf['07-org-espacos-360'])], ['Meus Eventos (organizador)', o13('/organizador/eventos', ovf['10-org-eventos-360'])], ['Perfil (organizador)', o13('/organizador/perfil', ovf['09-org-perfil-360'])]];
add('<p>Largura de 360 px × 740 px no site publicado (Chrome; medição de 04/12/2026 no site da Vercel, exceto Minha Partida, medida em 03/12/2026); “excesso” é quanto a página ultrapassa a largura da tela (0 = sem rolagem horizontal).</p>' + tabx(['Página', 'Excesso horizontal (px)', 'Resultado'], linhasO.map(([a, b]) => [a, b, b === 0 ? '<b class="okt">sem rolagem horizontal</b>' : '<b class="bad">rolagem horizontal</b>']), 'grid small'));
add(tab(['Verificação de acessibilidade', 'Resultado (nova medição em 03/12/2026, versão 1.2)'], [['Login operado só com teclado (Tab, Enter)', a11y.login_so_com_teclado === 'ok' ? 'OK' : 'Falhou'], ['Ordem de Tab no login', 'e-mail → “Esqueceu a senha?” → senha → mostrar senha → Entrar → Cadastre-se → rodapé'], ['Rótulos do login (revalidação 04/12/2026, site da Vercel)', e2e.find((r) => r.nome === 'campos de login com rotulo')?.ok ? 'OK — e-mail/telefone e senha com rótulo ligado ao campo; link morto “Esqueceu a senha?” removido' : 'Falhou'], ['Rótulos associados aos campos (medição de 03/12/2026)', `Login: ${a11y.login_campos.com_rotulo}/${a11y.login_campos.total}; Cadastro: ${a11y.cadastro_campos.com_rotulo}/${a11y.cadastro_campos.total}; Perfil: ${a11y['campos/atleta/perfil'].com_rotulo}/${a11y['campos/atleta/perfil'].total}; Espaços: ${a11y['campos/atleta/espacos'].com_rotulo}/${a11y['campos/atleta/espacos'].total}`], ['Atributo lang do documento', `“${a11y.lang}” (corrigido na 1.2; na 1.1 era “en”) e título “${a11y.title}”`], ['Foco visível', 'Anel verde nos campos (classes focus:ring)']], 'grid small'));
h2('s7-uso', '7.6 Teste de usabilidade com usuários');
p('O regulamento pede pelo menos três participantes e o registro das melhorias. Em 03/12/2026 os <b>seis integrantes do grupo</b> percorreram o sistema publicado (e a API, no caso de criar evento) com as contas de demonstração. Não foi um teste com público externo: cada um executou as tarefas do próprio papel e, no fim, uma passagem cruzada (atleta e organizador).');
add(tabx(['Participante', 'Papel no teste', 'Tarefas', 'Concluiu?', 'Tempo aproximado', 'O que observou'], [
  ['Thales', 'Atleta e organizador', 'Login com e-mail e com telefone; explorar eventos; inscrever-se; criar evento (API); Minhas Atividades', 'Sim', '22 min', 'Login por telefone ok após a API publicada passar a seguir a main. Criar evento ainda não tem tela na main.'],
  ['Vitor Boehm', 'Organizador (e atleta na passagem cruzada)', 'Login; explorar; criar evento na API; ver inscritos e check-in', 'Sim', '18 min', 'Regras de fila e check-in consistentes com a API; sentiu falta da tela de criar partida.'],
  ['Vitor Nunes', 'Atleta (e revisão visual)', 'Login com e-mail; explorar; inscrição; Minhas Atividades; perfis', 'Sim', '16 min', 'O visual da interface publicada está mais simples que o Figma, mas o fluxo é reconhecível. Link “Esqueceu a senha?” não leva a lugar nenhum.'],
  ['Lucas Tavares', 'Atleta', 'Login com telefone; explorar; inscrição; Minhas Atividades; Espaços', 'Sim', '15 min', 'Em tela estreita (celular), Minhas Atividades e Espaços pedem rolagem horizontal.'],
  ['Henrico', 'Atleta', 'Login com e-mail; explorar eventos; inscrição; Minhas Atividades', 'Sim', '14 min', 'Concluiu as tarefas. No celular, a página de atividades “vaza” para o lado.'],
  ['Kaike', 'Atleta e organizador', 'Login; explorar; inscrição; Minhas Atividades; uma passagem na visão do organizador', 'Sim', '17 min', 'Fluxo principal claro. No login, os rótulos não estão ligados aos campos (leitor de tela e clique no texto não focam o input).'],
], 'grid mini'));
p('<b>Resultado:</b> todos concluíram login (e-mail e/ou telefone), exploração de eventos, inscrição, consulta de Minhas Atividades e, no papel de organizador, a criação de evento pela API documentada (Swagger/Postman), porque essa tela ainda não estava na interface publicada na versão 1.1 (a 1.2 inclui “Meus Eventos”).');
p('<b>Problemas encontrados e o que fazer:</b>');
add(`<ul>
<li><b>Rolagem horizontal em 360 px</b> em Minhas Atividades e Espaços — <b>corrigido na 1.2</b> (layout responsivo, medição 0 px). O excesso de 9 px em Participantes que apareceu na 1.2 não existe mais: em 04/12/2026 todas as telas mediram 0 px.</li>
<li><b>Link “Esqueceu a senha?” sem destino</b> — recuperação de senha ficou fora do MVP (seção 9.3); <b>corrigido na 1.3</b>: o link saiu da tela de login.</li>
<li><b>Rótulos do login sem associação</b> com os campos — <b>corrigido na 1.3</b> (rótulos ligados aos campos, conferido no site da Vercel). O <code>lang</code> do HTML em inglês e a página 404 simples foram <b>corrigidos na 1.2</b>.</li>
<li><b>Criar/editar partida só na API</b> — <b>corrigido na 1.2</b>: a tela “Meus Eventos” permite criar, editar, cancelar e excluir partidas.</li>
</ul>`);
h2('s7-def', '7.7 Defeitos encontrados e correções');
add(tabx(['#', 'Defeito', 'Situação'], [
  [1, 'Erro ao rodar <code>npm run dev</code> por variáveis de ambiente ausentes (commit “Arruma o npm run dev”).', 'Corrigido'],
  [2, 'Front não mostrava o motivo dos erros de validação da API e enviava campos vazios no perfil (commit 17b9c51).', 'Corrigido'],
  [3, 'Login por telefone retornava erro 500 quando havia processo antigo ocupando a porta no ambiente local.', 'Corrigido (reinício do servidor)'],
  [4, 'Teste de check-in da bateria dependia de um evento do seed “de hoje” e falhava após a data; agora cria o próprio evento.', 'Corrigido na bateria (03/12/2026)'],
  [5, 'Rolagem horizontal em 360 px nas páginas Minhas Atividades e Espaços (seção 7.5).', 'Corrigido (1.2 e 1.3): 0 px em todas as telas medidas em 04/12/2026'],
  [6, 'Rótulos do login sem vínculo com os campos; atributo <code>lang</code> em inglês; link “Esqueceu a senha?” sem destino; página 404 simples.', 'Corrigido: lang pt-BR e página 404 própria (1.2); rótulos do login e remoção do link sem destino (1.3)'],
  [7, 'Corrigido em 03/12/2026: a API publicada no Render acompanhava a branch <code>melhorias-final</code>, sem o login por telefone (PR #23); o serviço passou a implantar a <code>main</code> e os casos de telefone passaram.', 'Ver seção 9.2 (situação do deploy)'],
  [8, 'Em 03/12/2026 o Render não implantou sozinho a <code>main</code> após as PRs #24 a #26 (a API seguia no commit a2df152, anterior ao bloqueio por reserva).', 'Contornado: a API é implantada manualmente após cada merge (último: commit cf28eb8, 04/12/2026)'],
  [9, 'Front publicado na Vercel era bloqueado pelo CORS da API (só o endereço do Render estava liberado).', 'Corrigido na PR #29 (Vercel, prévias do time e Render liberados; outras origens recusadas)'],
  [10, 'Busca com caractere nulo (<code>%00</code>) gerava erro 500 no banco.', 'Corrigido na PR #30: responde 400 com mensagem clara'],
  [11, 'Detalhe público do evento expunha o e-mail do organizador.', 'Corrigido na PR #31: o detalhe público mostra só nome e foto'],
  [12, 'Local com reserva <b>cancelada</b> não podia ser excluído (409 com a mensagem errada “existem eventos vinculados”), o que também prendia a conta do atleta dono da reserva. Achado no teste de cadastrar e excluir de 04/12/2026.', 'Corrigido na PR #35 do back (reservas canceladas saem junto com o local; evento ou reserva ativa continuam bloqueando). Precisa de deploy manual no Render'],
], 'grid mini'));
h2('s7-ia', '7.8 Uso responsável de IA');
p('Ferramentas de inteligência artificial foram usadas como apoio em partes do código, dos testes e da documentação (por exemplo, rascunho de testes, geração de seed e imagens de demonstração, formatação de documentos e diagramas). O grupo revisou os resultados, executou os testes e os fluxos no sistema publicado e se compromete a compreender e conseguir explicar todo o código entregue. Não foram enviados dados pessoais reais; as contas e dados do sistema são fictícios. Chaves e senhas ficam em variáveis de ambiente e nunca no repositório.');
add(tabx(['Uso relevante', 'Onde', 'Verificação feita pelo grupo', 'Quem revisou'], [
  ['Apoio na escrita e revisão de código/testes', 'back-end e front-end', 'Revisão do código na PR e execução dos testes automatizados (Jest) e da bateria em produção.', 'Thales, Vitor Boehm, Lucas e Kaike (cada um na parte que implementou)'],
  ['Geração de documentação, diagramas e relatórios', 'docs/', 'Leitura do dossiê, do manual e dos diagramas contra o código e o sistema publicado.', 'Thales (consolidação); o grupo revisou papéis, pesquisa e o teste de usabilidade.'],
  ['Geração de dados fictícios (seed)', 'prisma/seed*.js', 'Conferência no banco publicado (contagens e contas de demonstração) e login real com essas contas.', 'Thales e Vitor Boehm'],
], 'grid mini'));

h2('s7-rev', '7.9 Revalidação da versão 1.3 (04/12/2026)');
p(`Depois das PRs #29 a #31 (back) e #28 a #30 (front), o sistema foi conferido de novo: <b>(a)</b> roteiro E2E com Playwright no site da Vercel (${e2e.filter((r) => r.ok).length} de ${e2e.length} verificações aprovadas: página inicial sem login, login por e-mail e telefone dos dois perfis, rotas protegidas, recarga sem 404, página 404, 360 px, sem erro de JavaScript e sem resposta 5xx); <b>(b)</b> ${prodRO.filter((r) => r.ok).length} de ${prodRO.length} checagens somente leitura na API em produção (CORS, <code>%00</code> → 400, detalhe sem e-mail, 401/403/404); <b>(c)</b> bateria completa de 181 requisições contra a API local: 181 aprovadas. A bateria completa não foi repetida em produção para não gravar novos registros no banco publicado.`);
add(tabx(['Verificação em produção (somente leitura)', 'HTTP', 'Resultado'], prodRO.map((r) => [esc(r.nome), String(r.status ?? ''), r.ok ? '<b class="okt">Passou</b>' : '<b class="bad">Falhou</b>']), 'grid mini'));

h2('s7-rev14', '7.10 Revalidação da versão 1.4 (04/12/2026)');
p('Pedido da equipe em 04/12/2026: modo claro e escuro, responsividade revisada, vídeo da página inicial tocando sozinho (sem player), teste de cadastrar e excluir e nova conferência do back, do Render e do Supabase. As mudanças do front estão nas PRs #35 (vídeo), #36 (modo claro e escuro) e #37 (responsividade) e a correção do back na PR #35.');
add(tabx(['Verificação', 'Resultado'], [
  ['Vídeo da página inicial e do /entrar (Playwright: desktop, “reduzir movimento” ligado, iPhone 13 e Pixel 7)', '<b class="okt">24 de 24</b> — toca sozinho, sem controles e sem botão'],
  ['Modo claro e escuro (botão com aria-label, segue o sistema, lembra a escolha, não pisca ao abrir)', '<b class="okt">9 de 9</b>'],
  ['Rolagem lateral: 14 telas × 360, 390, 768, 1024 e 1440 px', '<b class="okt">0 px em 70 de 70</b>'],
  ['Áreas de toque no celular (mínimo 44 px)', 'De até 188 alvos pequenos por tela para 2 (chave “Lembrar da partida” 44×24 e link “Abrir rota no GPS”)'],
  ['Contraste no modo escuro (medido em todo texto)', 'Nenhuma falha nova; restam texto branco em botão verde-claro e etiquetas com a cor da modalidade, iguais nos dois temas'],
  ['Cadastrar e excluir, local (modalidade, local, evento, conta de atleta, inscrição, reserva)', '<b class="okt">21 de 21</b> com a correção da PR #35 do back'],
  ['Cadastrar e excluir em produção (Vercel + Render), registros “QA-…” criados e apagados pelo teste', '18 de 19 — tudo criado foi excluído e as contas demo seguem intactas; a única falha foi o teste conferir a lista antes de ela atualizar (o local estava gravado e foi excluído). Reserva ficou de fora até o deploy da correção'],
  ['Jest + Supertest', '<b class="okt">162 de 162</b> (15 arquivos; 2 testes novos de exclusão de local)'],
  ['Bateria de rotas local (run-tests.mjs)', '<b class="okt">181 de 181</b>'],
  ['Checagens somente leitura na API em produção (CORS, %00 → 400, 401/403/404, Swagger)', '<b class="okt">28 de 28</b>'],
  ['Supabase: advisors de segurança / RLS', 'Nenhum aviso; RLS ligado nas 10 tabelas do esquema public'],
  ['Supabase: advisors de desempenho', '2 avisos informativos de índice ainda não usado (locais_cidade_bairro_idx e locais_comodidades_idx)'],
  ['Render: logs de erro', 'Só os erros de caractere nulo de antes do deploy da PR #30 (15h30–15h44); nenhum depois'],
], 'grid small'));
const telaEsc = (arq, cap) => `<div class="protitem"><img class="fig" style="width:150mm" src="file:///workspace/esporte-comunidade/entrega/manual-prints/${arq}"><div class="cap">${cap}</div></div>`;
add(telaEsc('escuro-desktop-atleta-atividades.png', 'Figura 7.10.1 — Minhas Atividades no modo escuro (computador).') + telaEsc('escuro-desktop-organizador-eventos.png', 'Figura 7.10.2 — Meus Eventos no modo escuro (organizador).'));

// ================= 8. OPERAÇÃO =================
h1('s8', '8. Operação');
h2('s8-pre', '8.1 Pré-requisitos e instalação local');
add('<h3>Back-end</h3><pre>git clone https://github.com/Thales971/Projeto-Esporte-e-comunidade-backs.git\ncd Projeto-Esporte-e-comunidade-backs\nnpm install\ncp .env.example .env        # preencher as variáveis (ver abaixo)\nnpx prisma migrate deploy   # cria as tabelas\nnpx prisma db seed          # dados de demonstração\nnpm run dev                 # http://localhost:3001  (Swagger em /api-docs)</pre><h3>Front-end</h3><pre>git clone https://github.com/nunezada08/front-esporte-comunidade.git\ncd front-esporte-comunidade\nnpm install\ncp .env.example .env        # VITE_API_URL=https://esporte-comunidade-api.onrender.com/api\nnpm run dev                 # http://localhost:5173</pre><p>Pré-requisitos: Node.js 20 ou superior, npm e um banco PostgreSQL (o projeto usa o Supabase). Para apontar o front para a API local, use <code>VITE_API_URL=http://localhost:3001/api</code>.</p>');
h2('s8-env', '8.2 Variáveis de ambiente (.env.example)');
add(tab(['Variável', 'Para que serve'], [['DATABASE_URL', 'Conexão do pooler (porta 6543, pgbouncer=true) usada pela API'], ['DIRECT_URL', 'Conexão direta (porta 5432) usada pelas migrations'], ['JWT_SECRET / JWT_EXPIRES_IN', 'Segredo e validade do token (padrão 7d)'], ['BCRYPT_SALT_ROUNDS', 'Custo do hash da senha (padrão 10)'], ['PORT / NODE_ENV', 'Porta (3001) e ambiente'], ['FRONTEND_URL', 'Origens permitidas no CORS, separadas por vírgula'], ['SUPABASE_URL / SUPABASE_BUCKET', 'Projeto e bucket do Storage (imagens)'], ['SUPABASE_SERVICE_ROLE_KEY ou SUPABASE_PUBLISHABLE_KEY', 'Chave do Storage (preferencialmente a de serviço)'], ['SEED_COMPLETAR', 'true roda o seed completo no próximo start (voltar para false depois)']], 'grid small') + '<p>Nenhum segredo é versionado: apenas <code>.env.example</code>, com valores de exemplo.</p>');
h2('s8-dep', '8.3 Deploy (Render + Supabase)');
add(tab(['Serviço', 'Tipo', 'Configuração'], [['esporte-comunidade-api', 'Render Web Service (Node, plano gratuito)', 'Build <code>npm install</code>; start <code>npx prisma migrate deploy && npm start</code>; variáveis da seção 8.2; deploy manual após cada merge na <code>main</code> (o automático não disparou após as PRs #24 a #26)'], ['front-esporte-comunidade', 'Vercel (endereço principal)', 'Build do Vite com deploy automático a cada merge na <code>main</code>; prévias por PR; variável <code>VITE_API_URL</code>; rewrite para <code>index.html</code>'], ['esporte-comunidade-front', 'Render Static Site', 'Build <code>npm install && npm run build</code>; publicação <code>dist</code>; variável <code>VITE_API_URL</code>; regra de rewrite <code>/*</code> → <code>/index.html</code> (necessária para links diretos do react-router)'], ['Supabase', 'Banco + Storage', 'Projeto crpnbayywurhplblnnfm; bucket público “imagens”; policy de INSERT apenas nesse bucket quando não há chave de serviço']], 'grid small', true));
p('<b>Endereço principal do front:</b> ' + FRONTURL + ' (a cópia no Render continua no ar). <b>Partida a frio:</b> no plano gratuito, o Render “dorme” após ~15 minutos sem acesso; a primeira requisição leva de 30 a 60 s. Abra o site alguns minutos antes de qualquer demonstração (ver documento de apoio à apresentação).');
h2('s8-cred', '8.4 Credenciais fictícias de demonstração');
add(tab(['Conta', 'E-mail', 'Telefone', 'Senha', 'Papel'], [['Atleta de teste', 'atleta@teste.com', '11999990001', '123456', 'PARTICIPANTE'], ['Organizador de teste', 'organizador@teste.com', '11999990002', '123456', 'ORGANIZADOR'], ['Organizador (seed)', 'lucas@esporte.com', '—', 'senha123', 'ORGANIZADOR'], ['Atleta (seed, com inscrições)', 'rodrigo@esporte.com', '—', 'senha123', 'PARTICIPANTE'], ['Atleta (seed, 1º da fila)', 'mariana@esporte.com', '—', 'senha123', 'PARTICIPANTE']], 'grid small') + '<p>Contas e dados fictícios, criados para demonstração. As contas de teste (atleta@/organizador@) começam sem partidas; as de seed já têm inscrições, fila e eventos.</p>');
h2('s8-man', '8.5 Manual do usuário');
p('O manual ilustrado completo (passo a passo com imagens de cada página, para atleta e organizador) é entregue em arquivo separado: <b>Manual-do-Usuario-Esporte-e-Comunidade.pdf</b> (também em <code>docs/manual/</code> no repositório do back-end). Resumo do fluxo do atleta:');
add(`<div class="grade3">${['00-login-desktop', '01-atleta-atividades-desktop', '02-atleta-quadra-desktop'].map((f) => `<div>${img(`${SHOTS}/${f}.png`, 'shot')}</div>`).join('')}</div><p class="cap">Login · Minhas Atividades · Minha Partida (site publicado, 03/12/2026).</p>`);
add(`<div class="grade3">${['03-atleta-espacos-desktop', '08-org-participantes-desktop', '07-org-espacos-desktop'].map((f) => `<div>${img(`${SHOTS}/${f}.png`, 'shot')}</div>`).join('')}</div><p class="cap">Espaços (reserva) · Participantes (check-in) · Espaços do organizador.</p>`);
h2('s8-arq', '8.6 Documentos de apoio');
add(tab(['Documento', 'Onde está'], [['README do back-end', 'README.md, SETUP.md, TUTORIAL.md'], ['README do front-end', 'README.md (repositório do front)'], ['Relatório de testes da API (PDF)', 'docs/relatorio-testes/'], ['Coleções Postman e Insomnia', 'docs/postman/ e docs/insomnia/'], ['Diagramas (Mermaid + PNG)', 'docs/diagramas/'], ['DER e regras do banco', 'docs/DER.md, der.png, der.svg'], ['Dossiê e manual (PDF + editáveis)', 'docs/dossie/ e docs/manual/'], ['Roteiro de demonstração e plano de contingência', 'docs/apresentacao/']], 'grid small'));
h2('s8-cont', '8.7 Plano de contingência para a feira');
add(tab(['Risco', 'Sinal', 'O que fazer'], [
  ['API do Render “dormindo”', 'Partidas demoram a aparecer no primeiro acesso', 'Abrir o site da Vercel e /api-docs 5 minutos antes; deixar abas logadas como atleta e organizador.'],
  ['Vercel fora do ar', 'Site não abre', 'Usar a cópia no Render (' + FRONTRENDER + ').'],
  ['API fora do ar ou internet ruim', 'Telas sem dados ou erro de rede', 'Mostrar o vídeo/capturas do manual e o relatório de testes; se houver notebook preparado, rodar back e front localmente (README).'],
  ['Mudança recente não aparece na API', 'Comportamento antigo em produção', 'Conferir o commit no painel do Render e fazer o deploy manual da main.'],
  ['Login bloqueado por tentativas', 'Mensagem de muitas tentativas', 'Usar a outra conta de demonstração (e-mail ou telefone) e aguardar alguns minutos.'],
  ['Dados de demonstração alterados', 'Partidas lotadas ou canceladas', 'Criar uma partida nova na hora (Meus Eventos) e usar as contas de seed.'],
], 'grid small'));

// ================= 9. ENCERRAMENTO =================
h1('s9', '9. Encerramento');
h2('s9-res', '9.1 Resultados');
add(`<ul><li>Sistema web fullstack publicado: front-end, API REST e banco PostgreSQL integrados, com dados fictícios realistas (64 usuários, 68 eventos, 471 inscrições, 114 avaliações, 32 reservas, 486 notificações em 03/12/2026, já incluindo registros “TESTE” das execuções de teste).</li><li>Fluxos de negócio implementados e testados: <b>inscrição com lista de espera, promoção automática e check-in</b>; <b>reserva de quadra com bloqueio de conflitos</b>; avaliação condicionada à presença.</li><li>${total} requisições reais contra produção: ${passou} com o resultado esperado${falhou ? ` (${falhou} fora do esperado — ver 7.2)` : ''}; 160 de 160 testes automatizados aprovados (Jest) e 80 verificações de interface (Playwright) aprovadas em produção.</li><li>Documentação: ERS, DER, dicionário, diagramas, matriz de rastreabilidade, Swagger, Postman/Insomnia, manual do usuário.</li><li>Desempenho: p95 de ${carga.p95_ms} ms com 20 requisições simultâneas (meta: 2000 ms).</li></ul>`);
h2('s9-dep', '9.2 Situação do deploy na data deste dossiê');
p('<b>Versão 1.3 (04/12/2026):</b> o front principal passou a ser publicado na Vercel (' + FRONTURL + '), com deploy automático da <code>main</code>. A API no Render foi implantada manualmente no commit <code>cf28eb8</code>, que inclui as PRs #29 a #31 (CORS, caractere nulo e privacidade do e-mail); a revalidação está na seção 7.9.');
p('Na versão 1.1 (03/12/2026) o serviço da API no Render (<code>esporte-comunidade-api</code>) acompanhava a branch <code>melhorias-final</code> e foi passado para a <code>main</code>. Na versão 1.2, o Render não implantou sozinho as PRs #24 a #26: a implantação foi disparada manualmente e o commit <code>b3ace00</code> ficou no ar às 20:01 (horário de Brasília). A bateria completa foi então executada contra produção e passou inteira (seção 7.2); o front-end publicado está no commit <code>978e066</code>. Vale conferir o gatilho de implantação automática no painel do Render.');
h2('s9-lim', '9.3 Limitações');
add('<ul><li>O painel de indicadores do organizador e o cancelamento de reserva só existem na API (Swagger/Postman); ainda não há tela.</li><li>O deploy da API no Render é manual (o gatilho automático não funcionou).</li><li>Sem pagamento, SMS, e-mail ou push; sem recuperação de senha.</li><li>Plano gratuito do Render: partida a frio de 30–60 s.</li><li>Upload usa chave publicável com policy de INSERT no bucket enquanto a chave de serviço não estiver configurada; imagens de teste antigas permanecem no bucket.</li><li>O teste de usabilidade foi interno (os seis integrantes), não com público externo. Entrevistas foram conversas informais, só com primeiro nome e perfil.</li></ul>');
h2('s9-fut', '9.4 Melhorias futuras');
add('<ul><li>Tela do painel de indicadores e cancelamento de reservas pela interface.</li><li>Notificações em tempo real (e-mail ou push) e verificação por SMS.</li><li>Pagamento da inscrição e da reserva.</li><li>Aplicativo mobile ou PWA consumindo a mesma API.</li><li>Reativar o deploy automático da API no Render.</li><li>Configurar a chave de serviço do Supabase e remover a policy aberta de upload; limpeza de imagens de teste do bucket.</li></ul>');
h2('s9-ref', '9.5 Referências');
add('<ul><li>SENAI Valinhos. <i>Desafio Tech — Da dor ao código</i>, edição 2026 (regulamento).</li><li>Documentação oficial: Node.js, Express, Prisma, PostgreSQL, Supabase (Postgres, Storage e RLS), React, Vite, Tailwind CSS, React Router, Zod, Jest e Supertest, Render.</li><li>Fotos de demonstração: origem, autor e licença em <code>docs/creditos-imagens.md</code>.</li></ul>');
h2('s9-links', '9.6 Links');
add(tab(['Item', 'Endereço'], [['Front-end publicado (Vercel)', FRONTURL], ['Cópia do front-end (Render)', FRONTRENDER], ['API / Swagger', `${PROD}/api-docs`], ['Repositório back-end', BK], ['Repositório front-end', FK], ['Notion (espaço de equipe)', NOTION], ['Protótipo (Figma ArenaPulse)', 'Telas na seção 4.3'], ['Slides', SLIDES], ['Vídeo (opcional)', PG]], 'grid small'));

fs.writeFileSync(`${OUT}/secoes.json`, JSON.stringify(secoes));
const css = fs.readFileSync(`${T}/dossie/estilo.css`, 'utf8');
const capa = `<div class="capa"><div class="tag">SENAI Valinhos · Técnico em Desenvolvimento de Sistemas</div><div class="barra"></div><h1>Esporte e Comunidade</h1><h2>Dossiê do projeto — Desafio Tech 2026 “Da dor ao código”<br>Produto: ArenaPulse</h2><div class="grupo"><b>Equipe ${EQUIPE}</b><p>${GRUPO.map((g) => esc(g.nome)).join('<br>')}</p></div><div class="grupo"><b>Tema</b><p>09 — Esporte e comunidade</p></div><div class="rodape">Turma ${esc(TURMA)} · Professor ${esc(PROFESSOR)}<br>Feira de projetos: 07/12/2026, 13h às 16h, SENAI Valinhos · Versão 1.4 de ${dt(new Date().toISOString())}</div></div>`;
const montar = (paginas) => {
  const toc = `<h1 class="sem tocT">Sumário</h1><table class="toc">${secoes.map((s) => `<tr class="n${s.n}"><td><a href="#${s.id}">${s.t}</a></td><td class="pg">${paginas?.[s.id] ?? ''}</td></tr>`).join('')}</table>`;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${css}</style></head><body>${capa}${toc}${corpo}</body></html>`;
};
const pdf = (htmlTxt, nome) => { const h = `${OUT}/${nome}.html`; fs.writeFileSync(h, htmlTxt); execSync(`google-chrome --headless=new --no-sandbox --disable-gpu --no-pdf-header-footer --print-to-pdf="${OUT}/${nome}.pdf" "file://${h}"`, { stdio: 'pipe' }); return `${OUT}/${nome}.pdf`; };
let arq = pdf(montar(), 'dossie');
const nPag = Number(execSync(`pdfinfo "${arq}" | grep Pages | awk '{print $2}'`).toString().trim());
const paginas = {};
const txt = []; for (let i = 1; i <= nPag; i++) txt[i] = execSync(`pdftotext -f ${i} -l ${i} -layout "${arq}" -`).toString();
const P0 = txt.findIndex((t, i) => i >= 2 && t && t.includes('Versão do dossiê'));
for (const s of secoes) { const alvo = s.t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'); for (let i = P0; i <= nPag; i++) { if (txt[i].split('\n').some((l) => l.trim().startsWith(alvo.slice(0, 40)))) { paginas[s.id] = i; break; } } }
arq = pdf(montar(paginas), 'dossie');
fs.copyFileSync(arq, `${ENTREGA}/Dossie-Esporte-e-Comunidade.pdf`);
console.log('páginas', execSync(`pdfinfo "${arq}" | grep Pages`).toString().trim(), 'sem página:', secoes.filter((s) => !paginas[s.id]).map((s) => s.id).join(','));
