# Manual do Usuário — ArenaPulse (Esporte e Comunidade)

Sistema web para organizar e participar de partidas esportivas na comunidade: o **atleta** encontra e se inscreve em partidas e reserva quadras; o **organizador** cria modalidades e espaços, acompanha participantes e faz o check-in.

- Endereço do sistema: https://front-esporte-comunidade.vercel.app (cópia no Render: https://esporte-comunidade-front.onrender.com)
- API: https://esporte-comunidade-api.onrender.com (documentação Swagger em `/api-docs`)

> **Antes de começar:** o site fica na Vercel e a API em hospedagem gratuita (Render). Se a API ficar parada, o **primeiro acesso pode levar de 30 a 60 segundos** para carregar as partidas. Aguarde e atualize a página.

## Contas de demonstração

| Perfil | E-mail | Telefone | Senha |
|---|---|---|---|
| Atleta | atleta@teste.com | 11999990001 | 123456 |
| Organizador | organizador@teste.com | 11999990002 | 123456 |

## 1. Página inicial

![Página inicial](manual-prints/00-inicio-desktop.png)

Ao abrir o endereço do sistema aparece a página inicial, com vídeo de fundo, o número de partidas do dia e de vagas abertas. Ela não pede login.

![Próximas partidas](manual-prints/00-inicio-partidas-desktop.png)

Mais abaixo fica a lista **Próximas partidas** com data, modalidade, local, vagas e valor. Use **Ver mais partidas** para carregar as próximas. Quem não entrou é levado ao login ao clicar numa partida; o atleta logado vai direto para o detalhe da partida.

## 2. Entrar e criar conta

![Tela de login](manual-prints/00-login-desktop.png)

1. Na página inicial, clique em **Entrar** (ou **Já tenho conta**). A tela de login fica em `/entrar`.
2. Informe **e-mail ou telefone** (com DDD; parênteses e traço são aceitos) e a **senha**.
3. Clique em **Entrar na plataforma**. Você é levado à área do seu perfil (atleta ou organizador).
4. Se errar a senha várias vezes seguidas, o sistema bloqueia novas tentativas por alguns minutos (proteção contra abuso).
5. Se já estiver logado e clicar em **Entrar**, o sistema mostra o atalho para o seu painel ou a opção de trocar de conta.

### Criar conta

![Tela de cadastro](manual-prints/00-cadastro-desktop.png)

Na página inicial clique em **Criar conta** (ou, na tela de login, na aba **Criar conta**; endereço `/entrar?modo=criar`), preencha nome, e-mail, telefone e senha e confirme. Contas criadas pelo cadastro público são sempre de **atleta**; contas de organizador são criadas por quem administra o sistema.

## 3. Área do atleta

O menu superior tem: **Minhas Atividades**, **Explorar**, **Minha Partida** (detalhe da partida escolhida), **Espaços**, **Comunidade** e **Perfil**. No canto direito ficam o botão de tema (lua/sol), o **sino de notificações** (veja 3.7), a sua foto e o botão de sair. No celular, o menu fica numa segunda linha e rola para o lado.

### 3.1 Minhas Atividades

![Minhas atividades](manual-prints/01-atleta-atividades-desktop.png)

Lista as partidas em que você está inscrito, separadas por abas (**Todas**, **Confirmadas**, **Na fila de espera**, **Canceladas**). Em cada cartão você vê data, local, vagas e pode **cancelar a inscrição**. Na aba **Na fila de espera** a partida aparece com o selo **Na fila de espera** e o botão **Sair da lista de espera**. Ao lado ficam o resumo e as notificações. O **check-in** é liberado 1 hora antes do início e vai até o fim da partida.

No quadro **Minhas reservas de quadra** aparecem as reservas de horário que você fez em **Espaços**, com data, horário, valor e situação. Clique em **Cancelar reserva** e confirme para liberar o horário; a mensagem “Reserva cancelada.” confirma a operação.

![Minhas reservas de quadra](manual-prints/03b-atleta-minhas-reservas.png)

### 3.2 Explorar

![Explorar atividades](manual-prints/02b-atleta-explorar-desktop.png)

A aba **Explorar** (`/atleta/explorar`) reúne todas as partidas abertas em cartões com foto, modalidade, data, local, organizador e ocupação de vagas. No topo ficam as **atividades de hoje** e as **vagas abertas**. Use a busca (título, organizador ou arena), os filtros de **bairro/local**, **vagas** (todas, com vagas ou lotadas), **data** e os botões de **modalidade**.

- **Inscrever-se:** garante a vaga. Se a partida estiver lotada, o botão vira **Entrar na Lista de Espera** e o cartão mostra quantas pessoas já estão na fila.
- Depois de se inscrever, o cartão mostra **Inscrito** e o botão **Cancelar**; quem está na fila vê a posição (por exemplo, “2º na fila”) e o botão **Sair**. O sistema pede confirmação antes de cancelar ou sair.

![Explorar no celular](manual-prints/02b-atleta-explorar-celular.png)

### 3.3 Detalhe da partida

![Detalhe da partida](manual-prints/02-atleta-quadra-desktop.png)

Mostra data e horário, local e quadra, taxa de rateio (valor combinado com o organizador), quadro de vagas, comodidades, regras da partida, mapa de localização e a lista de participantes. Use o botão de inscrição: se a partida estiver lotada, você entra automaticamente na **fila de espera** e é promovido quando surge uma vaga.

### 3.3.1 Inscrição, fila de espera e cancelamento
- Você não pode se inscrever em duas partidas no mesmo horário.
- Partida lotada: entrada na fila de espera, por ordem de chegada.
- Cancelar libera a vaga e promove o primeiro da fila.
- Para desistir da fila, abra **Minhas Atividades**, aba **Na fila de espera**, e clique em **Sair da lista de espera**.

![Partida na fila de espera](manual-prints/12-atleta-na-fila.png)

### 3.4 Espaços e quadras

![Espaços e quadras](manual-prints/03-atleta-espacos-desktop.png)

Busque quadras por nome, região e data, veja capacidade, preço por hora e comodidades, e **reserve um horário livre**. As reservas mais recentes aparecem em **Minhas reservas** (painel à direita). Para cancelar uma reserva, use o quadro **Minhas reservas de quadra** em **Minhas Atividades** (veja 3.1).

### 3.5 Comunidade

![Comunidade](manual-prints/04-atleta-comunidades-desktop.png)

Descubra partidas por modalidade, organizador ou bairro, veja os **organizadores mais bem avaliados** e suas últimas partidas. Após jogar (com presença confirmada), você pode **avaliar** a partida (veja 3.8).

### 3.6 Meu perfil

![Perfil do atleta](manual-prints/05-atleta-perfil-desktop.png)

Edite nome, telefone, bairro, posição preferida, bio e foto. Clique em **Salvar alterações**. Aqui aparecem também suas estatísticas (partidas jogadas e avaliações feitas).

### 3.7 Notificações (sino)

![Sino de notificações](manual-prints/11-notificacoes-desktop.png)

O sino no cabeçalho mostra quantas notificações **não lidas** você tem (por exemplo, "Notificações (2 não lidas)"). Clique nele para ver a lista (inscrição confirmada, promoção da fila, evento cancelado) e use **Marcar todas como lidas** para zerar o contador. A lista é atualizada sozinha de tempos em tempos.

### 3.8 Avaliar uma partida

Em **Minhas Atividades**, nas partidas já concluídas em que você teve presença confirmada, clique em **Avaliar esta partida**, escolha uma nota de 1 a 5, escreva um comentário (opcional) e envie. Cada partida pode ser avaliada uma vez por atleta.

## 4. Área do organizador

O menu superior tem: **Esportes**, **Eventos**, **Espaços**, **Participantes** e **Perfil**, além do sino de notificações.

### 4.1 Esportes (modalidades)

![Esportes](manual-prints/06-org-esportes-desktop.png)

Clique em **Nova modalidade** para abrir a janela de cadastro (nome, descrição, cor, ícone e se está ativa). Em cada modalidade use **Editar** ou **Excluir**. O sistema avisa com “Modalidade criada!”, “Modalidade atualizada!” ou “Modalidade excluída.”. Uma modalidade com eventos vinculados não pode ser excluída.

### 4.2 Espaços e quadras

![Espaços](manual-prints/07-org-espacos-desktop.png)

Consulte as quadras, filtre por região e data e **reserve horários** para os seus eventos. O sistema não permite reservas sobrepostas no mesmo local, e a agenda do dia mostra como ocupados tanto os eventos quanto as reservas. Um evento também não pode ser criado nem remarcado para um horário em que a quadra já tem reserva ativa (aviso “Este local já tem uma reserva das X às Y”).

Somente o organizador vê o botão **Novo local**, que abre o cadastro (nome, endereço, bairro, cidade, CEP, tipo, capacidade, preço por hora, comodidades e se está ativo); cada local tem **Editar** e **Excluir** (não é possível excluir um local com eventos ou reservas ativas vinculados; reservas já canceladas não impedem a exclusão).

![Cadastro de local](manual-prints/14-org-novo-local.png)

### 4.3 Participantes e check-in

![Participantes](manual-prints/08-org-participantes-desktop.png)

Escolha o evento no topo. A tela mostra os contadores (**Check-in realizado**, **Lista de espera**, **Cancelamentos**, **Presença em quadra**), a **lista de participantes** com filtro por nome, a **lista de espera**, o local no mapa (OpenStreetMap) e o botão de **check-in** de cada atleta. O check-in abre 1 hora antes do início e vai até o fim da partida.

### 4.4 Eventos (Meus Eventos)

![Meus Eventos](manual-prints/10-org-eventos-desktop.png)

Página `/organizador/eventos`: lista as partidas que você organiza, com busca por título, local ou esporte e filtros **Todos**, **Ativos**, **Finalizados** e **Cancelados** (o padrão é **Ativos**).

- **Novo evento:** informe título, modalidade, local, data e hora, vagas (limitadas à capacidade do local) e taxa de rateio. O horário não pode coincidir com outro evento nem com uma reserva do mesmo local.
- **Editar:** altera os dados da partida (não é possível reduzir as vagas abaixo das já ocupadas).
- **Cancelar:** pede o motivo e avisa os inscritos e a fila. A mensagem final é, por exemplo, “Evento cancelado. 3 inscrito(s) e 1 da fila foram avisados.”. O evento passa para o filtro **Cancelados**, sem os botões Editar e Cancelar.
- **Excluir:** só é possível quando não há inscritos.
- **Minhas reservas de quadra:** abaixo da lista ficam as reservas de horário feitas em **Espaços**, cada uma com o botão **Cancelar reserva**.

![Evento cancelado](manual-prints/13-org-evento-cancelado.png)

### 4.5 Meu perfil

![Perfil do organizador](manual-prints/09-org-perfil-desktop.png)

Mesma tela de perfil do atleta: dados pessoais, foto e bio, com o resumo do que você organiza.

## 5. Modo claro e escuro

No canto do cabeçalho (ao lado do sino, ou no topo da página inicial e do login) há o botão de **lua/sol**. Um toque troca entre o modo claro e o escuro. Na primeira visita o site segue o tema do celular ou do computador; depois ele lembra a sua escolha.

![Página inicial no modo escuro](manual-prints/escuro-desktop-inicio.png)
![Minhas Atividades no modo escuro](manual-prints/escuro-desktop-atleta-atividades.png)
![Detalhe da partida no modo escuro](manual-prints/escuro-desktop-atleta-quadra.png)
![Meus Eventos no modo escuro](manual-prints/escuro-desktop-organizador-eventos.png)
![Espaços do organizador no modo escuro](manual-prints/escuro-desktop-organizador-espacos.png)
![Login no celular, modo escuro](manual-prints/escuro-celular-entrar.png)
![Minhas Atividades no celular, modo escuro](manual-prints/escuro-celular-atleta-atividades.png)

O vídeo de fundo da página inicial e do login **toca sozinho** ao abrir o site, sem precisar apertar nenhum botão.

## 6. Uso no celular (360 px)

O sistema é responsivo. Exemplo da página inicial, da tela de login, de Minhas Atividades e de Meus Eventos no celular:

![Página inicial no celular](manual-prints/00-inicio-360.png)
![Login no celular](manual-prints/00-login-360.png)
![Atividades no celular](manual-prints/01-atleta-atividades-360.png)
![Meus Eventos no celular](manual-prints/10-org-eventos-360.png)

Nenhuma página tem rolagem horizontal em 360, 390, 768, 1024 e 1440 px, e no celular os botões e campos têm pelo menos 44 px para o dedo acertar (conferido em 04/12/2026 em todas as telas, nos modos claro e escuro).

### Endereço inexistente

Se digitar um endereço que não existe, o sistema mostra a página **404 — Página não encontrada**, com o caminho de volta ao início.

![Página 404](manual-prints/15-pagina-404.png)

Se a sessão vencer (por exemplo, após muito tempo parado), o sistema volta sozinho para a tela de login (`/entrar`); basta entrar de novo.

## 7. Problemas comuns

| Situação | O que fazer |
|---|---|
| Página demora ou não carrega | Aguarde até 1 minuto (hospedagem gratuita "acordando") e atualize. |
| "Credenciais inválidas" | Confira e-mail/telefone e senha; use as contas de demonstração acima. |
| Muitas tentativas de login | Aguarde alguns minutos e tente novamente. |
| Botão de check-in indisponível | Só funciona de 1 hora antes do início até o fim da partida. |
| Voltei para a tela de login sozinho | A sessão venceu. Entre novamente. |
| Não consigo me inscrever | A partida pode estar lotada (você entra na fila) ou você já tem outra partida no mesmo horário. |
| Quero cancelar uma reserva de quadra | Em **Minhas Atividades** (atleta) ou **Meus Eventos** (organizador), quadro **Minhas reservas de quadra**, botão **Cancelar reserva**. |

Repositórios: https://github.com/Thales971/Projeto-Esporte-e-comunidade-backs · https://github.com/nunezada08/front-esporte-comunidade
