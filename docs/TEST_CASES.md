# Matriz de Testes - ArenaPulse (Esporte e Comunidade)

Testes automatizados de API (Jest + Supertest) contra um banco PostgreSQL **exclusivo para testes** (`.env.test`).
Cada caso apaga e recria os dados que usa, então a ordem não importa.

**Como executar:** `npm run test:preparar` (uma vez, cria as tabelas no banco de teste) e depois `npm test`.

**Resultado da última execução (04/12/2026):** 160 testes em 15 arquivos, **160 aprovados**, 0 falhas (`npm test`, banco PostgreSQL descartável).

**Como preencher:** depois de rodar, troque "A executar" por **Passou** ou **Falhou** e coloque o print/log na coluna Evidência. Reexecute após cada correção.

## Cobertura das regras de negócio

| Regra | Arquivos que testam |
|-------|---------------------|
| RN01 / RN13 - só eventos ativos e futuros recebem inscrição | inscricoes, regras |
| RN02 / RN05 - lista de espera e promoção automática com notificação | inscricoes, regras |
| RN03 - sem inscrição duplicada | inscricoes |
| RN04 / RN10 - permissões por dono (evento, conta, avaliação) | eventos, inscricoes, usuarios, avaliacoes, regras |
| RN06 / RN07 - avaliação só com presença, uma vez, nota 1 a 5 | avaliacoes |
| RN08 / RN09 - não excluir evento com inscritos; data futura | eventos |
| RN11 - choque de horário no local | regras |
| RN12 - cancelar evento cancela inscrições e notifica | regras |
| RN15 - atleta sem dois eventos no mesmo horário | robustez |
| RN16 - não cancelar depois do início | robustez |
| RN17 - janela de check-in | inscricoes, robustez |
| RN18 - vagas até a capacidade do local | robustez |
| Segurança (hash, token, JSON inválido, senha forte, e-mail normalizado) | auth, robustez |
| Reserva e evento não ocupam o mesmo horário no mesmo local (inclui envio simultâneo) | reservas |
| Painel do organizador, conta e perfil | painel-e-conta |
| CORS só para os fronts do projeto (Vercel, prévias do time, Render, localhost) | cors |
| Caractere nulo (%00 / \u0000) responde 400, não 500 | robustez |
| Detalhe público do evento sem e-mail do organizador | eventos |

## Casos de teste (160)

| ID | Arquivo | Caso | Status | Evidência |
|----|---------|------|--------|-----------|
| T01 | auth.test.js | Deve cadastrar usuário com sucesso | Passou | Jest 01/12/2026: passed |
| T02 | auth.test.js | Não deve permitir cadastrar uma conta como organizador | Passou | Jest 01/12/2026: passed |
| T03 | auth.test.js | Não deve cadastrar email duplicado | Passou | Jest 01/12/2026: passed |
| T04 | auth.test.js | Deve fazer login e retornar token | Passou | Jest 01/12/2026: passed |
| T05 | auth.test.js | Não deve fazer login com senha errada | Passou | Jest 01/12/2026: passed |
| T06 | usuarios.test.js | Deve listar usuários como organizador | Passou | Jest 01/12/2026: passed |
| T07 | usuarios.test.js | Não deve permitir que participante liste usuários | Passou | Jest 01/12/2026: passed |
| T08 | usuarios.test.js | Deve buscar o próprio usuário | Passou | Jest 01/12/2026: passed |
| T09 | usuarios.test.js | Não deve permitir que participante consulte outro usuário | Passou | Jest 01/12/2026: passed |
| T10 | usuarios.test.js | Deve retornar 400 para ID inválido | Passou | Jest 01/12/2026: passed |
| T11 | usuarios.test.js | Deve retornar 404 para usuário inexistente (organizador); participante recebe 403 | Passou | Jest 01/12/2026: passed |
| T12 | usuarios.test.js | Deve atualizar o próprio perfil | Passou | Jest 01/12/2026: passed |
| T13 | usuarios.test.js | Não deve permitir atualizar outro usuário como participante | Passou | Jest 01/12/2026: passed |
| T14 | usuarios.test.js | Não deve permitir alterar o próprio papel | Passou | Jest 01/12/2026: passed |
| T15 | usuarios.test.js | Não deve permitir atualização vazia | Passou | Jest 01/12/2026: passed |
| T16 | usuarios.test.js | Deve retornar 409 ao atualizar para um e-mail já cadastrado | Passou | Jest 01/12/2026: passed |
| T17 | usuarios.test.js | Deve excluir a própria conta | Passou | Jest 01/12/2026: passed |
| T18 | usuarios.test.js | Não deve permitir excluir outro usuário como participante | Passou | Jest 01/12/2026: passed |
| T19 | usuarios.test.js | Não deve permitir excluir outro ID, mesmo inexistente | Passou | Jest 01/12/2026: passed |
| T20 | usuarios.test.js | Não deve permitir que organizador altere ou exclua outro usuário | Passou | Jest 01/12/2026: passed |
| T21 | usuarios.test.js | Deve retornar 409 ao excluir usuário com eventos vinculados | Passou | Jest 01/12/2026: passed |
| T22 | categoria.test.js | Deve criar categoria como organizador | Passou | Jest 01/12/2026: passed |
| T23 | categoria.test.js | Não deve permitir criar categoria como participante | Passou | Jest 01/12/2026: passed |
| T24 | categoria.test.js | Não deve criar categoria com dados inválidos | Passou | Jest 01/12/2026: passed |
| T25 | categoria.test.js | Deve listar categorias | Passou | Jest 01/12/2026: passed |
| T26 | categoria.test.js | Deve buscar categoria por ID | Passou | Jest 01/12/2026: passed |
| T27 | categoria.test.js | Deve retornar 400 para ID inválido | Passou | Jest 01/12/2026: passed |
| T28 | categoria.test.js | Deve retornar 404 para categoria inexistente | Passou | Jest 01/12/2026: passed |
| T29 | categoria.test.js | Deve atualizar categoria | Passou | Jest 01/12/2026: passed |
| T30 | categoria.test.js | Deve retornar 404 ao atualizar categoria inexistente | Passou | Jest 01/12/2026: passed |
| T31 | categoria.test.js | Deve retornar 409 ao excluir categoria vinculada a evento | Passou | Jest 01/12/2026: passed |
| T32 | categoria.test.js | Deve retornar 404 ao excluir categoria inexistente | Passou | Jest 01/12/2026: passed |
| T33 | locais.test.js | Deve criar local como organizador | Passou | Jest 01/12/2026: passed |
| T34 | locais.test.js | Não deve permitir criar local como participante | Passou | Jest 01/12/2026: passed |
| T35 | locais.test.js | Não deve criar local com dados inválidos | Passou | Jest 01/12/2026: passed |
| T36 | locais.test.js | Deve listar locais | Passou | Jest 01/12/2026: passed |
| T37 | locais.test.js | Deve buscar local por ID | Passou | Jest 01/12/2026: passed |
| T38 | locais.test.js | Deve retornar 400 para ID inválido | Passou | Jest 01/12/2026: passed |
| T39 | locais.test.js | Deve retornar 404 para local inexistente | Passou | Jest 01/12/2026: passed |
| T40 | locais.test.js | Deve atualizar local | Passou | Jest 01/12/2026: passed |
| T41 | locais.test.js | Deve retornar 404 ao atualizar local inexistente | Passou | Jest 01/12/2026: passed |
| T42 | locais.test.js | Deve retornar 409 ao excluir local vinculado a evento | Passou | Jest 01/12/2026: passed |
| T43 | locais.test.js | Deve retornar 404 ao excluir local inexistente | Passou | Jest 01/12/2026: passed |
| T44 | locais.test.js | Deve excluir local sem eventos vinculados | Passou | Jest 01/12/2026: passed |
| T45 | eventos.test.js | Deve listar eventos com paginação | Passou | Jest 01/12/2026: passed |
| T46 | eventos.test.js | Deve criar evento como organizador | Passou | Jest 01/12/2026: passed |
| T47 | eventos.test.js | Não deve criar evento com data passada | Passou | Jest 01/12/2026: passed |
| T48 | eventos.test.js | Não deve permitir que não-organizador crie evento | Passou | Jest 01/12/2026: passed |
| T49 | eventos.test.js | Deve retornar 404 para evento inexistente | Passou | Jest 01/12/2026: passed |
| T50 | eventos.test.js | Deve filtrar eventos por categoria | Passou | Jest 01/12/2026: passed |
| T51 | eventos.test.js | Deve manter as vagas ocupadas ao atualizar o total de vagas | Passou | Jest 01/12/2026: passed |
| T52 | eventos.test.js | Deve retornar 400 para ID de evento inválido | Passou | Jest 01/12/2026: passed |
| T53 | eventos.test.js | Deve retornar 400 para paginação inválida | Passou | Jest 01/12/2026: passed |
| T54 | eventos.test.js | Deve retornar 404 ao criar evento com categoria inexistente | Passou | Jest 01/12/2026: passed |
| T55 | eventos.test.js | Deve retornar 404 ao criar evento com local inexistente | Passou | Jest 01/12/2026: passed |
| T56 | eventos.test.js | Deve retornar 404 ao atualizar evento com categoria inexistente | Passou | Jest 01/12/2026: passed |
| T57 | eventos.test.js | Não deve excluir evento com participante presente | Passou | Jest 01/12/2026: passed |
| T58 | eventos.test.js | Não deve permitir que outro organizador edite ou exclua o evento | Passou | Jest 01/12/2026: passed |
| T59 | inscricoes.test.js | Deve inscrever usuário em evento | Passou | Jest 01/12/2026: passed |
| T60 | inscricoes.test.js | Não deve inscrever duplicado no mesmo evento | Passou | Jest 01/12/2026: passed |
| T61 | inscricoes.test.js | Não deve inscrever em evento lotado | Passou | Jest 01/12/2026: passed |
| T62 | inscricoes.test.js | Deve listar minhas inscrições | Passou | Jest 01/12/2026: passed |
| T63 | inscricoes.test.js | Deve promover a próxima pessoa da lista de espera quando uma inscrição for cancelada | Passou | Jest 01/12/2026: passed |
| T64 | inscricoes.test.js | Deve realizar check-in e impedir sua repetição | Passou | Jest 01/12/2026: passed |
| T65 | inscricoes.test.js | Deve permitir uma nova inscrição após o cancelamento | Passou | Jest 01/12/2026: passed |
| T66 | inscricoes.test.js | Deve reativar uma inscrição cancelada ao promover alguém da lista de espera | Passou | Jest 01/12/2026: passed |
| T67 | inscricoes.test.js | Não deve permitir cancelar a mesma inscrição duas vezes | Passou | Jest 01/12/2026: passed |
| T68 | inscricoes.test.js | Não deve permitir que organizador de outro evento veja inscritos, faça check-in ou cancele | Passou | Jest 01/12/2026: passed |
| T69 | inscricoes.test.js | Deve permitir que o organizador dono do evento veja os inscritos | Passou | Jest 01/12/2026: passed |
| T70 | avaliacoes.test.js | Não deve permitir avaliar evento sem check-in | Passou | Jest 01/12/2026: passed |
| T71 | avaliacoes.test.js | Deve retornar média de avaliações | Passou | Jest 01/12/2026: passed |
| T72 | avaliacoes.test.js | Deve permitir ao autor criar, consultar, atualizar e excluir sua avaliação | Passou | Jest 01/12/2026: passed |
| T73 | avaliacoes.test.js | Deve impedir que outro participante edite ou exclua a avaliação | Passou | Jest 01/12/2026: passed |
| T74 | avaliacoes.test.js | Deve rejeitar dados inválidos e avaliações inexistentes ao atualizar | Passou | Jest 01/12/2026: passed |
| T75 | avaliacoes.test.js | Deve rejeitar uma segunda avaliação para o mesmo evento | Passou | Jest 01/12/2026: passed |
| T76 | avaliacoes.test.js | Não deve permitir que organizador crie avaliação | Passou | Jest 01/12/2026: passed |
| T77 | avaliacoes.test.js | Deve retornar 404 ao avaliar evento inexistente | Passou | Jest 01/12/2026: passed |
| T78 | avaliacoes.test.js | Deve retornar 400 para nota inválida | Passou | Jest 01/12/2026: passed |
| T79 | avaliacoes.test.js | Deve retornar 400 para ID inválido na listagem de avaliações | Passou | Jest 01/12/2026: passed |
| T80 | avaliacoes.test.js | Deve retornar 404 ao listar avaliações de evento inexistente | Passou | Jest 01/12/2026: passed |
| T81 | avaliacoes.test.js | Não deve permitir que o organizador altere a nota de um participante | Passou | Jest 01/12/2026: passed |
| T82 | avaliacoes.test.js | Deve permitir que o organizador do evento exclua avaliação de participante | Passou | Jest 01/12/2026: passed |
| T83 | avaliacoes.test.js | Não deve permitir que organizador de outro evento exclua a avaliação | Passou | Jest 01/12/2026: passed |
| T84 | avaliacoes.test.js | Deve retornar 400 para ID inválido ao excluir avaliação | Passou | Jest 01/12/2026: passed |
| T85 | regras.test.js | Não deve criar evento no mesmo local em horário sobreposto | Passou | Jest 01/12/2026: passed |
| T86 | regras.test.js | Deve permitir evento logo depois do término do outro | Passou | Jest 01/12/2026: passed |
| T87 | regras.test.js | Deve cancelar o evento, cancelar inscrições e notificar o atleta | Passou | Jest 01/12/2026: passed |
| T88 | regras.test.js | Não deve permitir que outro organizador cancele o evento | Passou | Jest 01/12/2026: passed |
| T89 | regras.test.js | Não deve finalizar evento que ainda não começou | Passou | Jest 01/12/2026: passed |
| T90 | regras.test.js | Deve promover o 1º da fila e notificá-lo quando alguém cancelar | Passou | Jest 01/12/2026: passed |
| T91 | regras.test.js | Deve permitir sair da lista de espera | Passou | Jest 01/12/2026: passed |
| T92 | regras.test.js | Não deve permitir marcar notificação de outro usuário | Passou | Jest 01/12/2026: passed |
| T93 | regras.test.js | Deve filtrar eventos lotados e com vagas | Passou | Jest 01/12/2026: passed |
| T94 | regras.test.js | Deve buscar evento pelo nome do organizador | Passou | Jest 01/12/2026: passed |
| T95 | regras.test.js | Deve mostrar o perfil público do organizador sem e-mail | Passou | Jest 01/12/2026: passed |
| T96 | regras.test.js | Deve retornar a agenda do local com o horário ocupado | Passou | Jest 01/12/2026: passed |
| T97 | robustez.test.js | Não deve inscrever o atleta em dois eventos no mesmo horário | Passou | Jest 01/12/2026: passed |
| T98 | robustez.test.js | Não deve cancelar inscrição depois que o evento começou | Passou | Jest 01/12/2026: passed |
| T99 | robustez.test.js | Não deve fazer check-in antes da janela (1h antes do início) | Passou | Jest 01/12/2026: passed |
| T100 | robustez.test.js | Não deve criar evento com mais vagas que a capacidade do local | Passou | Jest 01/12/2026: passed |
| T101 | robustez.test.js | Deve separar eventos futuros e passados | Passou | Jest 01/12/2026: passed |
| T102 | robustez.test.js | Deve filtrar por preço máximo e eventos gratuitos | Passou | Jest 01/12/2026: passed |
| T103 | robustez.test.js | Deve recusar intervalo de datas invertido e ordenação inválida | Passou | Jest 01/12/2026: passed |
| T104 | robustez.test.js | Deve ordenar eventos por vagas disponíveis | Passou | Jest 01/12/2026: passed |
| T105 | robustez.test.js | Deve recusar senha fraca no cadastro | Passou | Jest 01/12/2026: passed |
| T106 | robustez.test.js | Deve tratar e-mail com maiúsculas e espaços como a mesma conta | Passou | Jest 01/12/2026: passed |
| T107 | robustez.test.js | Deve responder 400 para JSON mal formatado | Passou | Jest 01/12/2026: passed |
| T108 | robustez.test.js | Deve recusar token inválido | Passou | Jest 01/12/2026: passed |
| T109 | robustez.test.js | Nunca deve devolver a senha nas respostas | Passou | Jest 01/12/2026: passed |
| T110 | reservas.test.js | Deve criar reserva e calcular o valor pelo preço/hora do local | Passou | Jest 01/12/2026: passed |
| T111 | reservas.test.js | Não deve permitir duas reservas no mesmo horário | Passou | Jest 01/12/2026: passed |
| T112 | reservas.test.js | Deve rejeitar fim antes do início e datas passadas | Passou | Jest 01/12/2026: passed |
| T113 | reservas.test.js | Deve listar só as próprias reservas, com filtro de status, e cancelar | Passou | Jest 01/12/2026: passed |
| T114 | reservas.test.js | Deve exigir autenticação | Passou | Jest 01/12/2026: passed |
| T115 | uploads.test.js | Deve exigir token | Passou | Jest 01/12/2026: passed |
| T116 | uploads.test.js | Deve recusar requisição sem arquivo | Passou | Jest 01/12/2026: passed |
| T117 | uploads.test.js | Deve recusar arquivo que não é imagem | Passou | Jest 01/12/2026: passed |
| T118 | uploads.test.js | Participante não pode enviar imagem de evento | Passou | Jest 01/12/2026: passed |
| T119 | uploads.test.js | Organizador que não é dono do evento recebe 403 | Passou | Jest 01/12/2026: passed |
| T120 | uploads.test.js | Evento inexistente retorna 404 | Passou | Jest 01/12/2026: passed |
| T121 | filtros.test.js | Eventos: categorias múltiplas, precoMin/precoMax, vagasMin e ordenação | Passou | Jest 01/12/2026: passed |
| T122 | filtros.test.js | Locais: capacidadeMin, precoMax, comodidade e ordenação | Passou | Jest 01/12/2026: passed |
| T123 | banco.test.js | O banco deve recusar duas reservas ativas sobrepostas na mesma quadra | Passou | Jest 01/12/2026: passed |
| T124 | banco.test.js | O banco deve recusar cor de categoria fora do formato hexadecimal e a API deve responder 400 | Passou | Jest 01/12/2026: passed |
| T125 | banco.test.js | atualizadoEm deve ser renovado automaticamente em updates | Passou | Jest 01/12/2026: passed |
| T126 | banco.test.js | Upload de imagem de categoria deve exigir token, papel de organizador e categoria existente | Passou | Jest 01/12/2026: passed |
| T127 | painel-e-conta.test.js | Deve calcular as estatísticas só com os eventos do organizador logado | Passou | Jest 03/12/2026: passed |
| T128 | painel-e-conta.test.js | Deve listar os eventos mais populares do organizador | Passou | Jest 03/12/2026: passed |
| T129 | painel-e-conta.test.js | Não deve deixar participante ver o dashboard | Passou | Jest 03/12/2026: passed |
| T130 | painel-e-conta.test.js | Deve consultar e atualizar o próprio perfil | Passou | Jest 03/12/2026: passed |
| T131 | painel-e-conta.test.js | Não deve aceitar papel nem campos desconhecidos no perfil | Passou | Jest 03/12/2026: passed |
| T132 | painel-e-conta.test.js | Deve trocar a senha e só aceitar a nova no login | Passou | Jest 03/12/2026: passed |
| T133 | painel-e-conta.test.js | Deve contar vagas abertas no resumo da tela Explorar | Passou | Jest 03/12/2026: passed |
| T134 | painel-e-conta.test.js | Deve finalizar evento que já começou e impedir finalizar de novo | Passou | Jest 03/12/2026: passed |
| T135 | painel-e-conta.test.js | Deve mostrar no perfil público do atleta as partidas jogadas | Passou | Jest 03/12/2026: passed |
| T136 | painel-e-conta.test.js | Deve marcar uma notificação como lida | Passou | Jest 03/12/2026: passed |
| T137 | usuarios.test.js | Participante consultando outro ID recebe 403 (não revela se o usuário existe) | Passou | Jest 03/12/2026: passed |
| T138 | reservas.test.js | Deve mostrar a reserva como horário ocupado na agenda do local | Passou | Jest 03/12/2026: passed |
| T139 | reservas.test.js | Não deve criar evento em cima de uma reserva da quadra | Passou | Jest 03/12/2026: passed |
| T140 | reservas.test.js | Reserva e evento no mesmo horário enviados ao mesmo tempo: só um é aceito | Passou | Jest 03/12/2026: passed |
| T141 | auth.test.js | Deve entrar com telefone e senha (cadastro com máscara) | Passou | Jest 03/12/2026: passed |
| T142 | auth.test.js | Deve aceitar o telefone com máscara no login | Passou | Jest 03/12/2026: passed |
| T143 | auth.test.js | Não deve entrar com telefone e senha errada ou telefone desconhecido | Passou | Jest 03/12/2026: passed |
| T144 | auth.test.js | Deve exigir e-mail ou telefone no login | Passou | Jest 03/12/2026: passed |
| T145 | auth.test.js | Não deve cadastrar dois usuários com o mesmo telefone | Passou | Jest 03/12/2026: passed |
| T146 | cors.test.js | Deve liberar o CORS para o front da Vercel (produção) | Passou | Jest 04/12/2026: passed |
| T147 | cors.test.js | Deve liberar o CORS para o front no Render | Passou | Jest 04/12/2026: passed |
| T148 | cors.test.js | Deve liberar o CORS para prévia da Vercel do time | Passou | Jest 04/12/2026: passed |
| T149 | cors.test.js | Deve liberar o CORS para http://localhost:5173 | Passou | Jest 04/12/2026: passed |
| T150 | cors.test.js | Não deve liberar o CORS para um site qualquer | Passou | Jest 04/12/2026: passed |
| T151 | cors.test.js | Não deve liberar o CORS para cópia do front em outro domínio da Vercel | Passou | Jest 04/12/2026: passed |
| T152 | cors.test.js | Não deve liberar o CORS para prévia da Vercel de outro time | Passou | Jest 04/12/2026: passed |
| T153 | cors.test.js | Deve liberar uma requisição GET real vinda da Vercel | Passou | Jest 04/12/2026: passed |
| T154 | eventos.test.js | Não deve mostrar o e-mail do organizador no detalhe público do evento | Passou | Jest 04/12/2026: passed |
| T155 | robustez.test.js | Deve recusar /api/eventos?q=%00 com 400 (e não 500) | Passou | Jest 04/12/2026: passed |
| T156 | robustez.test.js | Deve recusar /api/eventos?cidade=Campinas%00 com 400 | Passou | Jest 04/12/2026: passed |
| T157 | robustez.test.js | Deve recusar /api/eventos?bairro=%00Centro com 400 | Passou | Jest 04/12/2026: passed |
| T158 | robustez.test.js | Deve recusar /api/locais?q=%00 com 400 | Passou | Jest 04/12/2026: passed |
| T159 | robustez.test.js | Deve recusar corpo JSON com caractere nulo com 400 | Passou | Jest 04/12/2026: passed |
| T160 | robustez.test.js | Deve continuar aceitando buscas normais | Passou | Jest 04/12/2026: passed |

## Bateria de rotas (todas as rotas, em ordem)

Além do Jest, o script `scripts/testes-api/run-tests.mjs` chama **todas as rotas** da API, em ordem, com dados identificados pelo prefixo "TESTE". Como a bateria cria, altera e apaga registros, a rodada de 04/12/2026 foi feita num **servidor local com o mesmo código de produção** (commit `cf28eb8`) e banco PostgreSQL local descartável (migrations + seed): **181 requisições, 181 com o resultado esperado, 0 falhas**. Casos novos: CORS (Vercel, prévia da Vercel, Render e origem desconhecida), caractere nulo na URL e no corpo (400) e detalhe público do evento sem o e-mail do organizador.

Como rodar (local): `npm run dev` com o `.env` apontando para um banco de teste e depois `BASE_URL=http://localhost:3001/api node scripts/testes-api/run-tests.mjs saida.json`. Não rode a bateria contra o banco de produção.

Em produção (https://esporte-comunidade-api.onrender.com) foram feitas só **verificações de leitura** (28 de 28: health, listas e filtros, 400/401/404, caractere nulo, privacidade e CORS a partir da Vercel), e o site https://front-esporte-comunidade.vercel.app passou no teste de ponta a ponta com Playwright (53 de 53, só login nas contas de demonstração e navegação).

| Grupo | Casos | Passou |
|-------|-------|--------|
| Utilitários | 11 | 11 |
| Autenticação | 27 | 27 |
| Categorias | 13 | 13 |
| Locais | 16 | 16 |
| Eventos | 43 | 43 |
| Inscrições e lista de espera | 25 | 25 |
| Notificações | 5 | 5 |
| Avaliações | 11 | 11 |
| Reservas | 11 | 11 |
| Usuários | 16 | 16 |
| Dashboard | 3 | 3 |

O resultado completo (requisição, status e resposta de cada caso, com tokens e senhas mascarados) está em `scripts/testes-api/resultados/resultados-testes-api.json`; o relatório em PDF e a coleção Postman estão em `docs/`.

## Testes de usabilidade (preencher na validação com usuários)

| Participante | Tarefa | Concluiu? | Dificuldade observada | Melhoria aplicada |
|--------------|--------|-----------|------------------------|-------------------|
| P1 | Encontrar uma partida e se inscrever | | | |
| P2 | Entrar na fila de um evento lotado | | | |
| P3 | (Organizador) Fazer check-in dos participantes | | | |
