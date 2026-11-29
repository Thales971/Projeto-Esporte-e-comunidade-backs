# Matriz de Testes - ArenaPulse (Esporte e Comunidade)

Testes automatizados de API (Jest + Supertest) contra um banco PostgreSQL **exclusivo para testes** (`.env.test`).
Cada caso apaga e recria os dados que usa, então a ordem não importa.

**Como executar:** `npm run test:preparar` (uma vez, cria as tabelas no banco de teste) e depois `npm test`.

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

## Casos de teste (109)

| ID | Arquivo | Caso | Status | Evidência |
|----|---------|------|--------|-----------|
| T01 | auth.test.js | Deve cadastrar usuário com sucesso | A executar | |
| T02 | auth.test.js | Não deve permitir cadastrar uma conta como organizador | A executar | |
| T03 | auth.test.js | Não deve cadastrar email duplicado | A executar | |
| T04 | auth.test.js | Deve fazer login e retornar token | A executar | |
| T05 | auth.test.js | Não deve fazer login com senha errada | A executar | |
| T06 | usuarios.test.js | Deve listar usuários como organizador | A executar | |
| T07 | usuarios.test.js | Não deve permitir que participante liste usuários | A executar | |
| T08 | usuarios.test.js | Deve buscar o próprio usuário | A executar | |
| T09 | usuarios.test.js | Não deve permitir que participante consulte outro usuário | A executar | |
| T10 | usuarios.test.js | Deve retornar 400 para ID inválido | A executar | |
| T11 | usuarios.test.js | Deve retornar 404 para usuário inexistente | A executar | |
| T12 | usuarios.test.js | Deve atualizar o próprio perfil | A executar | |
| T13 | usuarios.test.js | Não deve permitir atualizar outro usuário como participante | A executar | |
| T14 | usuarios.test.js | Não deve permitir alterar o próprio papel | A executar | |
| T15 | usuarios.test.js | Não deve permitir atualização vazia | A executar | |
| T16 | usuarios.test.js | Deve retornar 409 ao atualizar para um e-mail já cadastrado | A executar | |
| T17 | usuarios.test.js | Deve excluir a própria conta | A executar | |
| T18 | usuarios.test.js | Não deve permitir excluir outro usuário como participante | A executar | |
| T19 | usuarios.test.js | Não deve permitir excluir outro ID, mesmo inexistente | A executar | |
| T20 | usuarios.test.js | Não deve permitir que organizador altere ou exclua outro usuário | A executar | |
| T21 | usuarios.test.js | Deve retornar 409 ao excluir usuário com eventos vinculados | A executar | |
| T22 | categoria.test.js | Deve criar categoria como organizador | A executar | |
| T23 | categoria.test.js | Não deve permitir criar categoria como participante | A executar | |
| T24 | categoria.test.js | Não deve criar categoria com dados inválidos | A executar | |
| T25 | categoria.test.js | Deve listar categorias | A executar | |
| T26 | categoria.test.js | Deve buscar categoria por ID | A executar | |
| T27 | categoria.test.js | Deve retornar 400 para ID inválido | A executar | |
| T28 | categoria.test.js | Deve retornar 404 para categoria inexistente | A executar | |
| T29 | categoria.test.js | Deve atualizar categoria | A executar | |
| T30 | categoria.test.js | Deve retornar 404 ao atualizar categoria inexistente | A executar | |
| T31 | categoria.test.js | Deve retornar 409 ao excluir categoria vinculada a evento | A executar | |
| T32 | categoria.test.js | Deve retornar 404 ao excluir categoria inexistente | A executar | |
| T33 | locais.test.js | Deve criar local como organizador | A executar | |
| T34 | locais.test.js | Não deve permitir criar local como participante | A executar | |
| T35 | locais.test.js | Não deve criar local com dados inválidos | A executar | |
| T36 | locais.test.js | Deve listar locais | A executar | |
| T37 | locais.test.js | Deve buscar local por ID | A executar | |
| T38 | locais.test.js | Deve retornar 400 para ID inválido | A executar | |
| T39 | locais.test.js | Deve retornar 404 para local inexistente | A executar | |
| T40 | locais.test.js | Deve atualizar local | A executar | |
| T41 | locais.test.js | Deve retornar 404 ao atualizar local inexistente | A executar | |
| T42 | locais.test.js | Deve retornar 409 ao excluir local vinculado a evento | A executar | |
| T43 | locais.test.js | Deve retornar 404 ao excluir local inexistente | A executar | |
| T44 | locais.test.js | Deve excluir local sem eventos vinculados | A executar | |
| T45 | eventos.test.js | Deve listar eventos com paginação | A executar | |
| T46 | eventos.test.js | Deve criar evento como organizador | A executar | |
| T47 | eventos.test.js | Não deve criar evento com data passada | A executar | |
| T48 | eventos.test.js | Não deve permitir que não-organizador crie evento | A executar | |
| T49 | eventos.test.js | Deve retornar 404 para evento inexistente | A executar | |
| T50 | eventos.test.js | Deve filtrar eventos por categoria | A executar | |
| T51 | eventos.test.js | Deve manter as vagas ocupadas ao atualizar o total de vagas | A executar | |
| T52 | eventos.test.js | Deve retornar 400 para ID de evento inválido | A executar | |
| T53 | eventos.test.js | Deve retornar 400 para paginação inválida | A executar | |
| T54 | eventos.test.js | Deve retornar 404 ao criar evento com categoria inexistente | A executar | |
| T55 | eventos.test.js | Deve retornar 404 ao criar evento com local inexistente | A executar | |
| T56 | eventos.test.js | Deve retornar 404 ao atualizar evento com categoria inexistente | A executar | |
| T57 | eventos.test.js | Não deve excluir evento com participante presente | A executar | |
| T58 | eventos.test.js | Não deve permitir que outro organizador edite ou exclua o evento | A executar | |
| T59 | inscricoes.test.js | Deve inscrever usuário em evento | A executar | |
| T60 | inscricoes.test.js | Não deve inscrever duplicado no mesmo evento | A executar | |
| T61 | inscricoes.test.js | Não deve inscrever em evento lotado | A executar | |
| T62 | inscricoes.test.js | Deve listar minhas inscrições | A executar | |
| T63 | inscricoes.test.js | Deve promover a próxima pessoa da lista de espera quando uma inscrição for cancelada | A executar | |
| T64 | inscricoes.test.js | Deve realizar check-in e impedir sua repetição | A executar | |
| T65 | inscricoes.test.js | Deve permitir uma nova inscrição após o cancelamento | A executar | |
| T66 | inscricoes.test.js | Deve reativar uma inscrição cancelada ao promover alguém da lista de espera | A executar | |
| T67 | inscricoes.test.js | Não deve permitir cancelar a mesma inscrição duas vezes | A executar | |
| T68 | inscricoes.test.js | Não deve permitir que organizador de outro evento veja inscritos, faça check-in ou cancele | A executar | |
| T69 | inscricoes.test.js | Deve permitir que o organizador dono do evento veja os inscritos | A executar | |
| T70 | avaliacoes.test.js | Não deve permitir avaliar evento sem check-in | A executar | |
| T71 | avaliacoes.test.js | Deve retornar média de avaliações | A executar | |
| T72 | avaliacoes.test.js | Deve permitir ao autor criar, consultar, atualizar e excluir sua avaliação | A executar | |
| T73 | avaliacoes.test.js | Deve impedir que outro participante edite ou exclua a avaliação | A executar | |
| T74 | avaliacoes.test.js | Deve rejeitar dados inválidos e avaliações inexistentes ao atualizar | A executar | |
| T75 | avaliacoes.test.js | Deve rejeitar uma segunda avaliação para o mesmo evento | A executar | |
| T76 | avaliacoes.test.js | Não deve permitir que organizador crie avaliação | A executar | |
| T77 | avaliacoes.test.js | Deve retornar 404 ao avaliar evento inexistente | A executar | |
| T78 | avaliacoes.test.js | Deve retornar 400 para nota inválida | A executar | |
| T79 | avaliacoes.test.js | Deve retornar 400 para ID inválido na listagem de avaliações | A executar | |
| T80 | avaliacoes.test.js | Deve retornar 404 ao listar avaliações de evento inexistente | A executar | |
| T81 | avaliacoes.test.js | Não deve permitir que o organizador altere a nota de um participante | A executar | |
| T82 | avaliacoes.test.js | Deve permitir que o organizador do evento exclua avaliação de participante | A executar | |
| T83 | avaliacoes.test.js | Não deve permitir que organizador de outro evento exclua a avaliação | A executar | |
| T84 | avaliacoes.test.js | Deve retornar 400 para ID inválido ao excluir avaliação | A executar | |
| T85 | regras.test.js | Não deve criar evento no mesmo local em horário sobreposto | A executar | |
| T86 | regras.test.js | Deve permitir evento logo depois do término do outro | A executar | |
| T87 | regras.test.js | Deve cancelar o evento, cancelar inscrições e notificar o atleta | A executar | |
| T88 | regras.test.js | Não deve permitir que outro organizador cancele o evento | A executar | |
| T89 | regras.test.js | Não deve finalizar evento que ainda não começou | A executar | |
| T90 | regras.test.js | Deve promover o 1º da fila e notificá-lo quando alguém cancelar | A executar | |
| T91 | regras.test.js | Deve permitir sair da lista de espera | A executar | |
| T92 | regras.test.js | Não deve permitir marcar notificação de outro usuário | A executar | |
| T93 | regras.test.js | Deve filtrar eventos lotados e com vagas | A executar | |
| T94 | regras.test.js | Deve buscar evento pelo nome do organizador | A executar | |
| T95 | regras.test.js | Deve mostrar o perfil público do organizador sem e-mail | A executar | |
| T96 | regras.test.js | Deve retornar a agenda do local com o horário ocupado | A executar | |
| T97 | robustez.test.js | Não deve inscrever o atleta em dois eventos no mesmo horário | A executar | |
| T98 | robustez.test.js | Não deve cancelar inscrição depois que o evento começou | A executar | |
| T99 | robustez.test.js | Não deve fazer check-in antes da janela (1h antes do início) | A executar | |
| T100 | robustez.test.js | Não deve criar evento com mais vagas que a capacidade do local | A executar | |
| T101 | robustez.test.js | Deve separar eventos futuros e passados | A executar | |
| T102 | robustez.test.js | Deve filtrar por preço máximo e eventos gratuitos | A executar | |
| T103 | robustez.test.js | Deve recusar intervalo de datas invertido e ordenação inválida | A executar | |
| T104 | robustez.test.js | Deve ordenar eventos por vagas disponíveis | A executar | |
| T105 | robustez.test.js | Deve recusar senha fraca no cadastro | A executar | |
| T106 | robustez.test.js | Deve tratar e-mail com maiúsculas e espaços como a mesma conta | A executar | |
| T107 | robustez.test.js | Deve responder 400 para JSON mal formatado | A executar | |
| T108 | robustez.test.js | Deve recusar token inválido | A executar | |
| T109 | robustez.test.js | Nunca deve devolver a senha nas respostas | A executar | |

## Testes de usabilidade (preencher na validação com usuários)

| Participante | Tarefa | Concluiu? | Dificuldade observada | Melhoria aplicada |
|--------------|--------|-----------|------------------------|-------------------|
| P1 | Encontrar uma partida e se inscrever | | | |
| P2 | Entrar na fila de um evento lotado | | | |
| P3 | (Organizador) Fazer check-in dos participantes | | | |
