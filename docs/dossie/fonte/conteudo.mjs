// Dados e textos do dossiê (derivados do projeto real). Tudo que só o grupo pode informar fica como [PREENCHER PELO GRUPO].
export const PG = '<span class="preencher">[PREENCHER PELO GRUPO]</span>';
export const TURMA = '2TDS2';
export const PROFESSOR = 'Eduardo Cesar Correia';
export const GRUPO = [
  { nome: 'Thales (Thales Torsatto)', git: 'Thales971', backs: 24, front: 37 },
  { nome: 'Vitor Boehm', git: 'Victor Boehm', backs: 13, front: 0 },
  { nome: 'Vitor Nunes', git: 'nunezada08', backs: 0, front: 5 },
  { nome: 'Lucas Tavares', git: 'lucas', backs: 3, front: 3 },
  { nome: 'Henrico', git: 'Henrico', backs: 0, front: 5 },
  { nome: 'Kaike', git: 'kaikez', backs: 2, front: 2 },
];

// RF: id, ator, requisito, prioridade, aceite, rotas (método + caminho como na API), páginas do front, testes Jest, status API, status interface
export const RF = [
  ['RF01', 'Visitante', 'Criar uma conta com nome, e-mail e senha válidos.', 'Alta', 'Conta persistida com senha em hash; e-mail repetido é rejeitado (409).', ['POST /auth/register'], 'Login (aba “Criar conta”)', 'auth', 'validado', 'implementado'],
  ['RF02', 'Usuário', 'Autenticar-se com e-mail ou telefone e senha e consultar a própria sessão.', 'Alta', 'Credenciais válidas devolvem token JWT; inválidas recebem 401 sem dizer qual campo falhou.', ['POST /auth/login', 'GET /auth/me'], 'Login', 'auth', 'validado', 'implementado'],
  ['RF03', 'Visitante / usuário', 'Listar e filtrar eventos por categoria, local, data, texto, status e vagas, com paginação.', 'Alta', 'Só eventos compatíveis com os filtros; metadados de paginação; busca sem resultado devolve lista vazia.', ['GET /eventos', 'GET /eventos/resumo'], 'Comunidade; Minhas Atividades; Esportes', 'eventos, filtros', 'validado', 'parcial (busca e modalidade; sem filtro por data/local na tela)'],
  ['RF04', 'Visitante / usuário', 'Consultar os detalhes de um evento.', 'Alta', 'ID existente devolve o evento e relações; inexistente devolve 404.', ['GET /eventos/:id'], 'Minha Partida (/atleta/quadra)', 'eventos', 'validado', 'implementado'],
  ['RF05', 'Organizador', 'Cadastrar evento ligado a categoria, local e organizador.', 'Alta', 'Evento criado com vagas disponíveis = total; data passada, choque de horário e vagas acima da capacidade são rejeitados.', ['POST /eventos'], 'Meus Eventos (/organizador/eventos)', 'eventos, regras, reservas', 'validado', 'implementado (botão “Novo evento”)'],
  ['RF06', 'Organizador', 'Atualizar ou cancelar um evento que administra.', 'Alta', 'Dados persistem; quem não é dono recebe 403; inexistente 404; cancelar notifica inscritos.', ['PUT /eventos/:id', 'PATCH /eventos/:id/cancelar', 'PATCH /eventos/:id/finalizar'], 'Meus Eventos', 'eventos, regras', 'validado', 'implementado (editar e cancelar com motivo; filtros Todos/Ativos/Finalizados/Cancelados)'],
  ['RF07', 'Organizador', 'Excluir evento sem inscrições confirmadas.', 'Média', 'Exclusão permitida remove; com inscritos devolve 409.', ['DELETE /eventos/:id'], 'Meus Eventos', 'eventos', 'validado', 'implementado'],
  ['RF08', 'Organizador', 'Criar, consultar, atualizar e excluir modalidades (categorias).', 'Média', 'Persistência confirmada; exclusão de categoria vinculada a evento é bloqueada (409).', ['GET /categorias', 'GET /categorias/:id', 'POST /categorias', 'PUT /categorias/:id', 'DELETE /categorias/:id'], 'Esportes (organizador: “Nova modalidade”)', 'categoria', 'validado', 'implementado (criar, editar e excluir)'],
  ['RF09', 'Organizador', 'Criar, consultar, atualizar e excluir locais (quadras) e ver a agenda de ocupação.', 'Média', 'Persistência confirmada; exclusão de local vinculado a evento é bloqueada (409).', ['GET /locais', 'GET /locais/:id', 'GET /locais/:id/agenda', 'POST /locais', 'PUT /locais/:id', 'DELETE /locais/:id'], 'Espaços (organizador: “Novo local”)', 'locais, reservas', 'validado', 'implementado (cadastro, edição, exclusão, filtros e agenda com eventos e reservas)'],
  ['RF10', 'Atleta', 'Inscrever-se em evento ativo e futuro.', 'Alta', 'Com vaga: inscrição confirmada e vagas − 1; sem duplicidade nem choque de horário.', ['POST /inscricoes'], 'Minha Partida; Minhas Atividades', 'inscricoes, robustez', 'validado', 'implementado'],
  ['RF11', 'Atleta', 'Entrar na lista de espera de evento sem vagas e sair dela.', 'Alta', 'Resposta 202 com a posição; não reduz vagas; posição única por evento.', ['POST /inscricoes', 'GET /inscricoes/minhas/espera', 'DELETE /inscricoes/espera/:eventoId'], 'Minha Partida; Minhas Atividades (aba “Na Fila de Espera”)', 'inscricoes, regras', 'validado', 'implementado (entra, acompanha e sai da fila pela tela)'],
  ['RF12', 'Atleta / organizador', 'Consultar as próprias inscrições ou os participantes e a fila de um evento.', 'Alta', 'Atleta vê só as suas; organizador vê os inscritos dos próprios eventos.', ['GET /inscricoes/minhas', 'GET /inscricoes/evento/:id', 'GET /inscricoes/evento/:id/espera'], 'Minhas Atividades; Participantes', 'inscricoes', 'validado', 'implementado'],
  ['RF13', 'Atleta / organizador', 'Cancelar uma inscrição.', 'Alta', 'Status CANCELADO; a vaga é liberada uma única vez e o 1º da fila é promovido; não cancela após o início.', ['PATCH /inscricoes/:id/cancelar'], 'Minha Partida; Participantes', 'inscricoes, robustez', 'validado', 'implementado'],
  ['RF14', 'Organizador', 'Registrar o check-in (presença) de um inscrito.', 'Alta', 'Status PRESENTE com data/hora; só na janela de 1 h antes do início até o fim; só o dono do evento.', ['PATCH /inscricoes/:id/checkin'], 'Participantes', 'inscricoes, regras', 'validado', 'implementado'],
  ['RF15', 'Atleta presente', 'Avaliar um evento com nota de 1 a 5 e comentário.', 'Média', 'Só com presença confirmada; uma avaliação por evento; nota fora de 1–5 é rejeitada.', ['POST /avaliacoes'], 'Minhas Atividades (“Avaliar esta partida”)', 'avaliacoes', 'validado', 'implementado (formulário nas partidas concluídas)'],
  ['RF16', 'Qualquer usuário', 'Consultar avaliações de um evento (lista, média e total) ou uma avaliação.', 'Média', 'Devolve avaliação, autor, média e quantidade; inexistente 404.', ['GET /avaliacoes/evento/:id', 'GET /avaliacoes/:id'], 'Comunidade (média e ranking dos organizadores)', 'avaliacoes', 'validado', 'parcial (exibe médias; sem lista de comentários)'],
  ['RF17', 'Autor', 'Atualizar nota e comentário da própria avaliação.', 'Média', 'Só o autor altera nota e comentário; outros recebem 403.', ['PUT /avaliacoes/:id'], '—', 'avaliacoes', 'validado', 'não disponível na tela'],
  ['RF18', 'Autor', 'Excluir a própria avaliação.', 'Média', 'Só o autor exclui; outros recebem 403.', ['DELETE /avaliacoes/:id'], '—', 'avaliacoes', 'validado', 'não disponível na tela'],
  ['RF19', 'Atleta / organizador', 'Reservar um horário de quadra, consultar e cancelar as próprias reservas.', 'Alta', 'Reserva futura de até 24 h; valor = preço/hora × duração; conflito com outra reserva ou evento devolve 409.', ['POST /reservas', 'GET /reservas/minhas', 'PATCH /reservas/:id/cancelar', 'GET /locais/:id/agenda'], 'Espaços', 'reservas', 'validado', 'implementado (reservar e listar; cancelar só pela API); agenda do local mostra a reserva como horário ocupado'],
  ['RF20', 'Usuário', 'Receber e marcar como lidas as notificações (inscrição, fila, promoção, cancelamento).', 'Média', 'Notificação criada nos eventos de inscrição; listar, filtrar não lidas e marcar como lida.', ['GET /notificacoes', 'PATCH /notificacoes/:id/lida', 'PATCH /notificacoes/lidas'], 'Sino no cabeçalho (atleta e organizador)', 'inscricoes, regras', 'validado', 'implementado (contador de não lidas, lista e “Marcar todas como lidas”)'],
  ['RF21', 'Usuário', 'Editar o perfil e enviar imagens (foto de perfil, capa de evento, local e modalidade).', 'Média', 'Imagem convertida para WebP e salva no Supabase Storage; devolve URL pública.', ['PUT /auth/me', 'POST /uploads/perfil', 'POST /uploads/eventos/:id', 'POST /uploads/locais/:id', 'POST /uploads/categorias/:id'], 'Perfil (atleta e organizador)', 'uploads, usuarios', 'validado', 'parcial (foto de perfil pela tela; demais imagens pela API)'],
  ['RF22', 'Organizador', 'Consultar indicadores e eventos populares.', 'Média', 'Estatísticas apenas dos próprios eventos.', ['GET /dashboard/estatisticas', 'GET /dashboard/eventos-populares'], '—', 'regras', 'validado', 'não disponível na tela'],
  ['RF23', 'Usuário', 'Consultar o perfil público e as estatísticas de um usuário (organizadores e atletas).', 'Média', 'Perfil público sem dados sensíveis.', ['GET /usuarios/:id/perfil', 'GET /usuarios/:id', 'GET /usuarios'], 'Comunidade; Participantes', 'usuarios', 'validado', 'implementado'],
];

export const RNF = [
  ['RNF01', 'Segurança', 'Senhas com hash; segredos em variáveis de ambiente; rotas protegidas validam token e papel no servidor.', 'Código: bcryptjs em UsuarioModel.js; .env.example sem segredos; middlewares auth e role; bateria com casos sem token (401), token inválido (401) e papel errado (403).', 'atendido'],
  ['RNF02', 'Usabilidade', 'Interface utilizável em 360 px, com mensagens de carregamento, sucesso e erro nos fluxos principais.', 'Mensagens de carregamento/erro existem (componentes Carregando, MensagemErro, botão com “Aguarde...”). Medição em 360 px em 03/12/2026: login, Minha Partida, Comunidade, Participantes, Esportes e Perfil sem rolagem horizontal; Minhas Atividades (226 px) e Espaços (573 px) têm rolagem horizontal.', 'parcial'],
  ['RNF03', 'Desempenho', 'Com até 20 requisições simultâneas, a listagem paginada de eventos responde em até 2 s no percentil 95.', 'Teste de carga documentado (seção 7.4): 100 requisições, 20 simultâneas, contra produção.', 'atendido'],
  ['RNF04', 'Acessibilidade', 'Formulários e ações principais operáveis por teclado, com rótulos associados e foco visível.', 'Login completo só com teclado: OK; ordem de Tab coerente; foco visível (anel verde). Rótulos associados: Perfil 6/6; Espaços 2/3; Login 0/2 (rótulos existem visualmente, mas sem vínculo htmlFor/id). Atributo lang do HTML está como "en" (inglês).', 'parcial'],
  ['RNF05', 'Confiabilidade', 'Inscrição e cancelamento mantêm vagas consistentes, sem liberar ou consumir a mesma vaga duas vezes.', 'Transações no back-end; CHECK vagas entre 0 e total; UNIQUE (evento, usuário); testes robustez.test.js e regras.test.js; bateria com cancelamento e promoção da fila.', 'atendido'],
  ['RNF06', 'Disponibilidade / publicação', 'Front, API e banco acessíveis em ambiente de demonstração.', 'Vercel (front principal), Render (API e cópia do front) e Supabase; /health responde 200. No plano gratuito a 1ª requisição após inatividade leva ~30–60 s (plano de contingência no documento de apoio à apresentação).', 'atendido (com ressalva)'],
];

export const RN = [
  ['RN01', 'Somente eventos ativos e futuros aceitam inscrições.', 'API'],
  ['RN02', 'Sem vagas, o atleta entra na lista de espera com a próxima posição (única por evento).', 'API (transação) + UNIQUE (eventoId, posicao)'],
  ['RN03', 'Um atleta não pode ter duas inscrições ativas no mesmo evento.', 'API + UNIQUE no banco'],
  ['RN04', 'O organizador só edita, cancela, exclui, faz check-in e vê inscritos dos próprios eventos.', 'API'],
  ['RN05', 'Ao cancelar uma inscrição, o 1º da fila é promovido e notificado; sem fila, a vaga é liberada.', 'API (transação)'],
  ['RN06', 'Apenas atletas com check-in podem avaliar um evento.', 'API'],
  ['RN07', 'Cada atleta avalia um evento uma única vez, com nota de 1 a 5.', 'API + UNIQUE e CHECK'],
  ['RN08', 'Não é possível excluir evento com inscrições ativas (deve ser cancelado).', 'API'],
  ['RN09', 'Eventos não podem ser criados ou atualizados com data no passado.', 'API'],
  ['RN10', 'Cada usuário só altera ou exclui a própria conta.', 'API'],
  ['RN11', 'O mesmo local não pode ter dois eventos em horários que se sobreponham.', 'API + EXCLUDE (GiST)'],
  ['RN12', 'Cancelar um evento cancela as inscrições confirmadas, esvazia a fila e notifica os atletas.', 'API (transação)'],
  ['RN13', 'Eventos cancelados ou finalizados não podem ser editados nem receber inscrições.', 'API'],
  ['RN14', 'Vagas disponíveis ficam sempre entre 0 e o total de vagas.', 'API + CHECK'],
  ['RN15', 'O atleta não pode estar inscrito em dois eventos no mesmo horário.', 'API'],
  ['RN16', 'Não é possível cancelar a inscrição depois que o evento começou.', 'API'],
  ['RN17', 'O check-in abre 1 hora antes do início e fecha no fim do evento.', 'API'],
  ['RN18', 'O evento não pode ter mais vagas do que a capacidade do local.', 'API'],
  ['RN19', 'Uma quadra não pode ter duas reservas (nem reserva e evento) em horários sobrepostos; reserva é futura e dura até 24 h.', 'API + EXCLUDE (GiST) nas reservas'],
  ['RN20', 'O cadastro público cria sempre um PARTICIPANTE; contas ORGANIZADOR são criadas por processo controlado (seed).', 'API'],
];

export const HISTORIAS = [
  ['Como atleta, quero me inscrever numa partida, para garantir minha vaga.', 'Dado um evento ativo, futuro e com vaga, quando envio a inscrição autenticado, então recebo confirmação, a inscrição é gravada e as vagas diminuem em 1. Dado que já estou inscrito, quando tento de novo, então a API recusa (409) e não altera as vagas.', 'RF10 · RN01 · RN03 · RN15'],
  ['Como atleta, quero entrar na lista de espera de uma partida lotada, para participar se alguém desistir.', 'Dado um evento sem vagas, quando solicito inscrição, então sou colocado na fila (202) com a posição, sem criar inscrição confirmada nem mudar as vagas. Quando alguém cancela, então o 1º da fila é promovido e notificado.', 'RF11 · RN02 · RN05'],
  ['Como atleta, quero cancelar minha inscrição, para liberar a vaga a outra pessoa.', 'Dada uma inscrição confirmada minha, quando cancelo antes do início, então o status vira CANCELADO e a vaga é liberada uma única vez. Depois do início, a API recusa (400).', 'RF13 · RN05 · RN16'],
  ['Como organizador, quero registrar a presença dos inscritos, para controlar quem compareceu.', 'Dada uma inscrição confirmada de um evento meu, quando marco presença dentro da janela (1 h antes até o fim), então o status vira PRESENTE com data e hora. Fora da janela ou por outro organizador, a API recusa.', 'RF14 · RN04 · RN17'],
  ['Como atleta presente, quero avaliar a partida, para compartilhar minha experiência.', 'Dada uma inscrição com presença, quando envio nota de 1 a 5, então a avaliação entra na média. Sem presença ou com avaliação já feita, a API recusa.', 'RF15 · RN06 · RN07'],
  ['Como atleta ou organizador, quero reservar um horário de quadra, para garantir o espaço.', 'Dada uma quadra livre, quando reservo um horário futuro, então a reserva é criada com o valor calculado. Dado um horário já reservado ou ocupado por evento, quando tento reservar, então a API recusa (409) e informa o motivo.', 'RF19 · RN19'],
  ['Como organizador, quero cadastrar uma partida, para reunir participantes.', 'Dado que sou organizador, quando envio dados válidos, então a partida é criada com vagas disponíveis = total. Data passada, choque de horário no local ou vagas acima da capacidade são recusados.', 'RF05 · RN09 · RN11 · RN18'],
  ['Como usuário, quero entrar com e-mail ou telefone, para acessar mais rápido.', 'Dada uma conta com telefone cadastrado, quando informo o telefone (com ou sem máscara) e a senha, então recebo o token. Com senha errada ou telefone inexistente, recebo 401 sem revelar qual campo falhou.', 'RF02'],
];

// Dicionário: descrição por coluna (a estrutura e as restrições vêm do schema.prisma)
export const DESC = {
  id: 'Identificador (chave primária, autoincremento).', criadoEm: 'Data/hora de criação.', atualizadoEm: 'Data/hora da última alteração (preenchida por gatilho).',
  'usuarios.nome': 'Nome completo.', 'usuarios.email': 'E-mail de acesso (único, em minúsculas).', 'usuarios.senha': 'Hash bcrypt da senha (nunca em texto puro).', 'usuarios.telefone': 'Telefone (único); permite login por telefone.', 'usuarios.papel': 'Papel: ORGANIZADOR ou PARTICIPANTE.', 'usuarios.fotoUrl': 'URL da foto no Supabase Storage.', 'usuarios.bio': 'Texto de apresentação.', 'usuarios.bairro': 'Bairro do usuário.', 'usuarios.posicao': 'Posição preferida no esporte.', 'usuarios.vinculo': 'MENSALISTA ou AVULSO.',
  'categorias.nome': 'Nome da modalidade (único).', 'categorias.descricao': 'Descrição da modalidade.', 'categorias.cor': 'Cor hexadecimal #RRGGBB.', 'categorias.icone': 'Nome do ícone na interface.', 'categorias.imagemUrl': 'Imagem da modalidade.', 'categorias.ativo': 'Se a modalidade aparece para escolha.',
  'locais.nome': 'Nome da quadra/espaço.', 'locais.endereco': 'Logradouro e número.', 'locais.bairro': 'Bairro.', 'locais.cidade': 'Cidade.', 'locais.cep': 'CEP.', 'locais.capacidade': 'Máximo de pessoas (limita as vagas do evento).', 'locais.tipo': 'Tipo do espaço (Quadra, Campo…).', 'locais.comodidades': 'Lista de comodidades (vestiário, estacionamento…).', 'locais.fotoUrl': 'Foto do local.', 'locais.precoHora': 'Preço por hora para reserva.', 'locais.ativo': 'Se aceita eventos e reservas.',
  'eventos.titulo': 'Título da partida.', 'eventos.descricao': 'Descrição.', 'eventos.regras': 'Regras da partida.', 'eventos.dataHora': 'Início (futuro na criação).', 'eventos.duracaoMin': 'Duração em minutos.', 'eventos.vagasTotal': 'Total de vagas.', 'eventos.vagasDisponiveis': 'Vagas livres (0 a vagasTotal).', 'eventos.preco': 'Preço por pessoa (≥ 0).', 'eventos.genero': 'MISTO, FEMININO ou MASCULINO.', 'eventos.nivel': 'LIVRE, INICIANTE, INTERMEDIARIO ou AVANCADO.', 'eventos.categoriaId': 'Modalidade (FK).', 'eventos.localId': 'Local (FK).', 'eventos.organizadorId': 'Organizador dono (FK).', 'eventos.status': 'ATIVO, CANCELADO ou FINALIZADO.', 'eventos.motivoCancelamento': 'Motivo informado ao cancelar.', 'eventos.canceladoEm': 'Quando foi cancelado.', 'eventos.imagemUrl': 'Capa do evento.',
  'inscricoes.eventoId': 'Evento (FK, cascata).', 'inscricoes.usuarioId': 'Atleta (FK).', 'inscricoes.status': 'CONFIRMADO, CANCELADO ou PRESENTE.', 'inscricoes.origem': 'DIRETA ou LISTA_ESPERA (promovida).', 'inscricoes.dataInscricao': 'Quando se inscreveu.', 'inscricoes.checkinEm': 'Data/hora do check-in.', 'inscricoes.canceladaEm': 'Quando foi cancelada.', 'inscricoes.canceladaPorId': 'Quem cancelou (FK, SET NULL).', 'inscricoes.observacao': 'Observação livre.',
  'avaliacoes.eventoId': 'Evento avaliado (FK, cascata).', 'avaliacoes.usuarioId': 'Autor (FK).', 'avaliacoes.nota': 'Nota inteira de 1 a 5 (CHECK).', 'avaliacoes.comentario': 'Comentário opcional.',
  'lista_espera.eventoId': 'Evento (FK, cascata).', 'lista_espera.usuarioId': 'Atleta na fila (FK).', 'lista_espera.posicao': 'Posição na fila (única por evento).', 'lista_espera.dataEntrada': 'Quando entrou na fila.', 'lista_espera.notificadoEm': 'Quando foi avisado.',
  'notificacoes.usuarioId': 'Destinatário (FK, cascata).', 'notificacoes.eventoId': 'Evento relacionado (FK, SET NULL).', 'notificacoes.tipo': 'INSCRICAO_CONFIRMADA, LISTA_ESPERA, PROMOVIDO_DA_FILA, INSCRICAO_CANCELADA ou EVENTO_CANCELADO.', 'notificacoes.titulo': 'Título do aviso.', 'notificacoes.mensagem': 'Texto do aviso.', 'notificacoes.lidaEm': 'Quando foi lida.',
  'reservas.localId': 'Quadra reservada (FK).', 'reservas.usuarioId': 'Quem reservou (FK).', 'reservas.dataHoraInicio': 'Início da reserva.', 'reservas.dataHoraFim': 'Fim da reserva.', 'reservas.valorTotal': 'Valor calculado (preço/hora × duração).', 'reservas.status': 'PENDENTE, CONFIRMADA ou CANCELADA.', 'reservas.observacao': 'Observação livre.',
};

export const PAGINAS = [
  ['/', 'Login / Cadastro', 'Todos', 'Entrar com e-mail ou telefone; criar conta de atleta.'],
  ['/atleta/atividades', 'Minhas Atividades', 'Atleta', 'Próxima partida, confirmadas, fila de espera, concluídas e vaga sugerida.'],
  ['/atleta/quadra', 'Minha Partida', 'Atleta', 'Detalhe da partida; inscrever, entrar na fila, cancelar.'],
  ['/atleta/espacos', 'Espaços', 'Atleta', 'Quadras, filtros, agenda do dia e reserva de horário.'],
  ['/atleta/comunidades', 'Comunidade', 'Atleta', 'Partidas abertas, organizadores e ranking.'],
  ['/atleta/perfil', 'Perfil', 'Atleta', 'Editar dados e trocar a foto.'],
  ['/organizador/esportes', 'Esportes', 'Organizador', 'Modalidades com a contagem de partidas abertas; criar, editar e excluir modalidades.'],
  ['/organizador/eventos', 'Meus Eventos', 'Organizador', 'Criar, editar, cancelar (com motivo) e excluir partidas; filtros por situação.'],
  ['/organizador/espacos', 'Espaços', 'Organizador', 'Quadras, agenda, reservas e cadastro de locais.'],
  ['*', 'Página não encontrada', 'Todos', 'Tela 404 para endereços inexistentes.'],
  ['/organizador/participantes', 'Participantes', 'Organizador', 'Inscritos, lista de espera, check-in, cancelamento e mapa.'],
  ['/organizador/perfil', 'Perfil', 'Organizador', 'Editar dados e trocar a foto.'],
];

export const NOTION = 'https://app.notion.com/p/P-gina-Inicial-do-Espa-o-de-Equipe-1d5e25c897f080c789c7eff3293960cb';

export const PAPEIS = [
  ['Thales (Thales Torsatto)', 'Thales971', 'Full stack, banco e documentação', 'Front-end, back-end, modelagem e migrations do banco, integração com o Supabase Storage, login por e-mail ou telefone, dossiê, manuais e relatórios de teste.', 'Vitor Boehm (back e banco); Vitor Nunes (front)'],
  ['Vitor Boehm', 'Victor Boehm', 'Back-end e API (maior parte) e apoio no banco', 'Validações, tratamento de erros, regras de inscrição, check-in e lista de espera, testes da API e parte do esquema do banco.', 'Thales'],
  ['Vitor Nunes', 'nunezada08', 'Front-end, UX/UI e organização no Notion', 'Páginas do front, identidade visual e protótipo no Figma (ArenaPulse) e organização do quadro e das sprints no Notion.', 'Henrico'],
  ['Lucas Tavares', 'lucas', 'Front-end e back-end', 'Telas do front e rotinas da API; correções de testes e do servidor.', 'Kaike'],
  ['Henrico', 'Henrico', 'Front-end', 'Páginas e componentes da interface do atleta, alinhados ao protótipo.', 'Vitor Nunes'],
  ['Kaike', 'kaikez', 'Back-end e front-end', 'Endpoints da API (avaliações) e telas do front.', 'Lucas Tavares'],
];

export const FICHAS = [
  ['Thales (Thales Torsatto)', 'PRs e commits de integração no front e no back, migrations, Storage, login por telefone, dossiê e manuais.', 'Apoiou os colegas a ligar as páginas à API e a documentar o que já estava pronto, sem alterar o layout das telas de cada um.', 'Participou das sprints e testou os fluxos de atleta e de organizador. Apresentação na feira prevista com o grupo em 07/12/2026.', 'Aprendi a fechar o ciclo front, back, banco e documentação num produto publicado. A maior dificuldade foi integrar a API sem mexer no visual que cada colega tinha construído.'],
  ['Vitor Boehm', 'Maior parte da API: validações, inscrição, check-in, lista de espera e testes; apoio no banco.', 'Ajudou o grupo a definir e revisar as regras de negócio no servidor (vaga, fila e presença).', 'Participou das sprints e testou principalmente os fluxos da API e do organizador. Apresentação na feira prevista com o grupo.', 'Aprendi a colocar regra de negócio no servidor e no banco para a mesma vaga não ser ocupada duas vezes. A maior dificuldade foi pensar na concorrência da fila de espera.'],
  ['Vitor Nunes', 'Páginas do front, protótipo e design system no Figma, organização do Notion.', 'Manteve o padrão visual do grupo e o quadro de tarefas visível para todo mundo.', 'Organizou o Notion, participou das sprints e testou a interface (login, navegação e identidade visual). Apresentação na feira prevista com o grupo.', 'Aprendi a levar um protótipo do Figma até um sistema visual coerente e a organizar o trabalho da equipe no Notion. A maior dificuldade foi manter o que foi desenhado alinhado com o que deu para entregar no prazo.'],
  ['Lucas Tavares', 'Telas do front e trechos da API; correções de testes e do servidor.', 'Ajudou a alinhar o contrato entre as telas e as rotas da API.', 'Participou das sprints e testou inscrição, atividades e espaços. Apresentação na feira prevista com o grupo.', 'Aprendi a trabalhar nos dois lados da aplicação. A maior dificuldade foi manter front e API falando a mesma língua quando um endpoint mudava.'],
  ['Henrico', 'Páginas e componentes do front do atleta.', 'Ajudou a manter o visual das telas próximo ao protótipo.', 'Participou das sprints e testou Minhas Atividades, Comunidade e o fluxo de inscrição. Apresentação na feira prevista com o grupo.', 'Aprendi a montar páginas em React com Tailwind a partir do protótipo. A maior dificuldade foi deixar o layout consistente em telas estreitas.'],
  ['Kaike', 'Endpoints de avaliações no back e telas no front.', 'Ajudou nos dois repositórios quando uma entrega pedia API e tela ao mesmo tempo.', 'Participou das sprints e testou login, explorar partidas e perfil. Apresentação na feira prevista com o grupo.', 'Aprendi a transitar entre API e interface numa mesma entrega. A maior dificuldade foi trocar de contexto entre back e front sem perder o fio da regra de negócio.'],
];
