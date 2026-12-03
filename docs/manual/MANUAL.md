# Manual do Usuário — ArenaPulse (Esporte e Comunidade)

Sistema web para organizar e participar de partidas esportivas na comunidade: o **atleta** encontra e se inscreve em partidas e reserva quadras; o **organizador** cria modalidades e espaços, acompanha participantes e faz o check-in.

- Endereço do sistema: https://esporte-comunidade-front.onrender.com
- API: https://esporte-comunidade-api.onrender.com (documentação Swagger em `/api-docs`)

> **Antes de começar:** o sistema roda em hospedagem gratuita (Render). Se ficar parado, o **primeiro acesso pode levar de 30 a 60 segundos** para carregar. Aguarde e atualize a página.

## Contas de demonstração

| Perfil | E-mail | Telefone | Senha |
|---|---|---|---|
| Atleta | atleta@teste.com | 11999990001 | 123456 |
| Organizador | organizador@teste.com | 11999990002 | 123456 |

## 1. Entrar e criar conta

![Tela de login](manual-prints/00-login-desktop.png)

1. Abra o endereço do sistema.
2. Informe **e-mail ou telefone** (com DDD; parênteses e traço são aceitos) e a **senha**.
3. Clique em **Entrar na plataforma**. Você é levado à área do seu perfil (atleta ou organizador).
4. Se errar a senha várias vezes seguidas, o sistema bloqueia novas tentativas por alguns minutos (proteção contra abuso).

### Criar conta

![Tela de cadastro](manual-prints/00-cadastro-desktop.png)

Na tela de login, escolha **Criar conta**, preencha nome, e-mail, telefone e senha e confirme. Contas criadas pelo cadastro público são sempre de **atleta**; contas de organizador são criadas por quem administra o sistema.

## 2. Área do atleta

O menu superior tem: **Minhas Partidas**, **Reservar quadra** (Espaços), **Comunidade** e o seu **perfil** (foto e nome, no canto direito).

### 2.1 Minhas Atividades

![Minhas atividades](manual-prints/01-atleta-atividades-desktop.png)

Lista as partidas em que você está inscrito, separadas por abas (**Todas**, **Confirmadas**, **Na fila de espera**, **Canceladas**). Em cada cartão você vê data, local, vagas e pode **cancelar a inscrição**. Ao lado ficam o resumo e as notificações. O **check-in** é liberado 1 hora antes do início e vai até o fim da partida.

### 2.2 Detalhe da partida

![Detalhe da partida](manual-prints/02-atleta-quadra-desktop.png)

Mostra data e horário, local e quadra, taxa de rateio (valor combinado com o organizador), quadro de vagas, comodidades, regras da partida, mapa de localização e a lista de participantes. Use o botão de inscrição: se a partida estiver lotada, você entra automaticamente na **fila de espera** e é promovido quando surge uma vaga.

### 2.2.1 Inscrição, fila de espera e cancelamento
- Você não pode se inscrever em duas partidas no mesmo horário.
- Partida lotada: entrada na fila de espera, por ordem de chegada.
- Cancelar libera a vaga e promove o primeiro da fila.

### 2.3 Espaços e quadras

![Espaços e quadras](manual-prints/03-atleta-espacos-desktop.png)

Busque quadras por nome, região e data, veja capacidade, preço por hora e comodidades, e **reserve um horário livre**. As reservas feitas aparecem em **Minhas reservas** (painel à direita), onde podem ser canceladas.

### 2.4 Comunidade

![Comunidade](manual-prints/04-atleta-comunidades-desktop.png)

Descubra partidas por modalidade, organizador ou bairro, veja os **organizadores mais bem avaliados** e suas últimas partidas. Após jogar (com presença confirmada), você pode **avaliar** a partida.

### 2.5 Meu perfil

![Perfil do atleta](manual-prints/05-atleta-perfil-desktop.png)

Edite nome, telefone, bairro, posição preferida, bio e foto. Clique em **Salvar alterações**. Aqui aparecem também suas estatísticas (partidas jogadas e avaliações feitas).

## 3. Área do organizador

O menu superior tem: **Esporte**, **Espaço**, **Participantes** e **Perfil**.

### 3.1 Esportes (modalidades)

![Esportes](manual-prints/06-org-esportes-desktop.png)

Cadastre, edite e exclua modalidades, com imagem. Uma modalidade com eventos vinculados não pode ser excluída.

### 3.2 Espaços e quadras

![Espaços](manual-prints/07-org-espacos-desktop.png)

Consulte as quadras, filtre por região e data e **reserve horários** para os seus eventos. O sistema não permite reservas sobrepostas no mesmo local.

### 3.3 Participantes e check-in

![Participantes](manual-prints/08-org-participantes-desktop.png)

Escolha o evento no topo. A tela mostra os contadores (**Check-in realizado**, **Lista de espera**, **Cancelamentos**, **Presença em quadra**), a **lista de participantes** com filtro por nome, a **lista de espera**, o local no mapa (OpenStreetMap) e o botão de **check-in** de cada atleta. O check-in abre 1 hora antes do início e vai até o fim da partida.

### 3.4 Eventos (Meus Eventos)

Página `/organizador/eventos` (em revisão no repositório do front, PR #14): permite **criar, editar e acompanhar** as partidas que você organiza, com busca por título, local ou esporte e o botão **Novo evento**. Ao criar um evento, informe título, modalidade, local, data e hora, vagas (limitadas à capacidade do local) e taxa de rateio.

### 3.5 Meu perfil

![Perfil do organizador](manual-prints/09-org-perfil-desktop.png)

Mesma tela de perfil do atleta: dados pessoais, foto e bio, com o resumo do que você organiza.

## 4. Uso no celular (360 px)

O sistema é responsivo. Exemplo da tela de login e de Minhas Atividades no celular:

![Login no celular](manual-prints/00-login-360.png)
![Atividades no celular](manual-prints/01-atleta-atividades-360.png)

**Limitação conhecida:** em Minhas Atividades e Espaços há rolagem horizontal em telas de 360 px. Está registrada no dossiê (seção 7) como melhoria futura.

## 5. Problemas comuns

| Situação | O que fazer |
|---|---|
| Página demora ou não carrega | Aguarde até 1 minuto (hospedagem gratuita "acordando") e atualize. |
| "Credenciais inválidas" | Confira e-mail/telefone e senha; use as contas de demonstração acima. |
| Muitas tentativas de login | Aguarde alguns minutos e tente novamente. |
| Botão de check-in indisponível | Só funciona de 1 hora antes do início até o fim da partida. |
| Não consigo me inscrever | A partida pode estar lotada (você entra na fila) ou você já tem outra partida no mesmo horário. |

Repositórios: https://github.com/Thales971/Projeto-Esporte-e-comunidade-backs · https://github.com/nunezada08/front-esporte-comunidade
