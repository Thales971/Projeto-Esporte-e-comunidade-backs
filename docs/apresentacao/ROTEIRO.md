# Apoio à Apresentação — ArenaPulse (Esporte e Comunidade)

Roteiro de demonstração (cerca de 5 minutos) e plano de contingência.

## 1. Preparação (antes de começar)

- [ ] **5 minutos antes**, abra o site https://front-esporte-comunidade.vercel.app e a API https://esporte-comunidade-api.onrender.com/api-docs para "acordar" a API no Render (plano gratuito), que dorme após inatividade e leva 30–60 s no primeiro acesso. Cópia do front no Render: https://esporte-comunidade-front.onrender.com.
- [ ] **Partida da feira (para o check-in funcionar ao vivo):** no dia 07/12 não há nenhuma partida entre 13h e 16h, e o check-in só abre 1 hora antes do início. Antes das 13h, entre como organizador, em **Meus Eventos → Novo evento** crie uma partida para **07/12 às 14:00 com 120 min** de duração (ex.: Futsal, Centro Esportivo Norte - Quadra A, 10 vagas). Depois entre como atleta, abra **Explorar** e clique em **Inscrever-se** nela. Assim o check-in fica liberado das 13h às 16h, a feira inteira.
- [ ] Faça login uma vez como atleta e outra como organizador (duas janelas/abas anônimas) e deixe as abas prontas.
- [ ] Tenha à mão: slides (Canva, "Esporte e Comunidade"), o **vídeo de backup**, as **capturas de tela** (pasta `manual-prints` / manual PDF) e o dossiê.
- [ ] Confira internet e energia; feche abas pesadas.

Contas de demonstração (senha **123456**):

| Perfil | E-mail | Telefone |
|---|---|---|
| Atleta | atleta@teste.com | 11999990001 |
| Organizador | organizador@teste.com | 11999990002 |

## 2. Roteiro (≈ 5 min)

**Quem fala:** o grupo combina antes do ensaio quem assume cada parte (Integrante 1 a 6 é só uma sugestão de divisão). Todos devem saber explicar qualquer parte do sistema.

| Tempo | Quem fala | O que mostrar | Fala-chave |
|---|---|---|---|
| 0:00–0:30 | Integrante 1 | Slide do problema e **página inicial** (vídeo tocando sozinho e próximas partidas, sem login); tocar no botão **lua/sol** para mostrar o modo escuro | Falta de um lugar único para achar partidas, vagas e quadras na comunidade. |
| 0:30–1:00 | Integrante 1 | **Entrar** (`/entrar`) como atleta por telefone (11999990001 / 123456) | Login por e-mail **ou** telefone; sessão por token JWT. |
| 1:00–2:00 | Integrante 2 | **Explorar**: filtrar por modalidade, bairro e vagas; **Inscrever-se** numa partida; mostrar uma partida lotada com **Entrar na Lista de Espera** | RN02 (fila), RN15 (sem horários conflitantes). |
| 2:00–2:30 | Integrante 2 | **Espaços** → **reservar** um horário livre; depois **Minhas Atividades** → **Minhas reservas de quadra** → **Cancelar reserva** | RN19: reservas não se sobrepõem. |
| 2:30–2:45 | Integrante 3 | Sair e entrar como organizador (organizador@teste.com) | Perfis com permissões diferentes. |
| 2:45–3:30 | Integrante 3 | **Meus Eventos** (`/organizador/eventos`): tentar criar um evento com mais vagas que a capacidade do local (o servidor recusa) e depois um válido; **cancelar** esse evento informando o motivo e mostrar o filtro **Cancelados** | Vagas limitadas à capacidade do local (RN18); cancelamento notifica os inscritos. |
| 3:30–4:15 | Integrante 4 | **Participantes**: escolher a **partida da feira** (preparada antes), mostrar lista, lista de espera e fazer o **check-in** do atleta; depois o **sino de notificações** | Check-in só de 1 h antes até o fim da partida; notificações dentro do sistema. |
| 4:15–4:30 | Integrante 5 | **Esportes** (Nova modalidade) e **Espaços** (Novo local), só o organizador | Cadastro de modalidades e locais direto pela tela. |
| 4:30–5:00 | Integrante 6 | Dossiê/testes: relatório de testes da API e números | 162 testes automatizados, bateria de 181 requisições, documentação Swagger. |

Observações:
- Use os eventos de demonstração 65–70 para mostrar telas cheias e crie na hora o evento que for cancelar, para não gastar os de demonstração.
- O deploy da API no Render é manual. Antes da feira, confira no painel do Render se o commit em produção é o `e01adab` (ou mais novo) da `main` do back; se não for, use **Manual Deploy → Deploy latest commit**. Os fronts (Vercel e Render) atualizam sozinhos.
- As contas de demonstração têm poucos dados; para mostrar a tela cheia use também as contas de seed documentadas no README do back-end.
- Evite mostrar o painel do banco e as senhas na tela.

## 3. Plano de contingência

| Risco | Plano |
|---|---|
| **Render "dormindo"** (primeiro acesso lento) | Abrir o site e a API 5 minutos antes; durante a fala inicial, deixar uma aba já aberta e logada. |
| **Vercel fora do ar** | Usar a cópia do front no Render (https://esporte-comunidade-front.onrender.com). |
| **Sem internet / site fora do ar** | 1) Trocar para o roteiro com o **vídeo de backup** (gravar antes, ~3 min, seguindo a tabela acima). 2) Usar as **capturas de tela** do manual. 3) Rodar **local** (abaixo). |
| **Erro de login** (limite de tentativas) | Aguardar alguns minutos ou usar a outra conta; evitar errar a senha na demo. |
| **Dados mudaram** | Usar eventos de demonstração 65–70 e criar um novo evento durante a demo (o horário não pode coincidir com outro evento nem com uma reserva do mesmo local). |

### Rodar local (plano C)

Back-end (precisa do arquivo `.env` com `DATABASE_URL`, `JWT_SECRET` etc.; ver README do back):

```
npm install
npx prisma migrate deploy
npm run dev
```

Front-end:

```
npm install
# .env: VITE_API_URL=http://localhost:3001/api
npm run dev
```

## 4. Perguntas prováveis da banca

- **Por que fila de espera?** Evita perder o interessado quando a partida lota (RN02).
- **Como garantem que não há conflito de reservas?** Restrição no banco (EXCLUDE) e validação na API; evento e reserva também não podem ocupar o mesmo horário no mesmo local, e o local é bloqueado durante a criação para evitar duas operações ao mesmo tempo.
- **Como testaram?** 162 testes automatizados (Jest, 06/12), bateria de 181 requisições contra a API local (181 de 181 em 06/12) e de 173 contra a API em produção (03/12), verificações de interface no site da Vercel (Playwright) e testes manuais das telas de atleta e organizador em 06/12; ver dossiê, seção 7 e adendo 1.5.
- **E segurança?** Senha com hash (bcrypt), token JWT com papéis, validação com Zod, CORS só para os fronts do projeto, limite de tentativas no login e dados sensíveis (e-mail do organizador) fora das rotas públicas.
- **O que ficou fora?** Aplicativo mobile, SMS, recuperação de senha, pagamentos e a tela do painel de indicadores (seção 3.1 do dossiê). O cancelamento de reserva, que antes só existia na API, ganhou tela em 06/12.
