# Documentação da API - ArenaPulse (Esporte e Comunidade)

- **Base URL local:** `http://localhost:3001/api`
- **Lista completa de rotas e filtros:** seção "Endpoints Principais" do `README.md`
- **Coleção pronta para testar:** `docs/insomnia/arenapulse-api.insomnia.json`

## Autenticação

1. `POST /auth/login` com `{ "email": "...", "senha": "..." }`
2. A resposta traz `token` e `usuario` (com o `papel`: `ORGANIZADOR` ou `PARTICIPANTE`).
3. Nas rotas protegidas envie o cabeçalho:

```
Authorization: Bearer <token>
```

O token expira conforme `JWT_EXPIRES_IN` (padrão 7 dias).

## Formato das respostas

**Sucesso com um registro**

```json
{ "message": "Evento criado com sucesso", "data": { "id": 1, "titulo": "..." } }
```

**Listagens paginadas** (`?page=1&limit=10`, máximo 100 por página)

```json
{ "data": [ ... ], "total": 42, "page": 1, "limit": 10, "totalPages": 5 }
```

**Erro de validação** (campos inválidos, faltando ou extras)

```json
{
  "error": "Dados inválidos",
  "detalhes": [{ "path": ["vagasTotal"], "message": "Number must be greater than 0" }]
}
```

**Erro de regra de negócio, permissão ou registro inexistente**

```json
{ "error": "Este local já está reservado para \"Vôlei 6x6\" das 19:30 às 21:00" }
```

## Códigos HTTP usados

| Código | Quando acontece |
|--------|-----------------|
| 200 | Consulta, atualização ou ação concluída |
| 201 | Registro criado (inclusive inscrição confirmada) |
| 202 | Evento lotado: o atleta entrou na lista de espera |
| 400 | Dados inválidos, JSON mal formatado ou regra violada (ex.: data no passado, check-in fora do horário) |
| 401 | Sem token, token inválido/expirado ou login incorreto |
| 403 | Usuário logado sem permissão (ex.: organizador mexendo no evento de outro) |
| 404 | Registro ou rota não encontrada |
| 409 | Conflito: duplicidade, horário ocupado, evento com inscritos, cancelamento simultâneo |
| 413 | Corpo da requisição maior que 100 kB |
| 429 | Muitas tentativas de login ou cadastro |
| 500 | Erro interno (detalhes técnicos não são expostos) |

## Exemplos dos fluxos principais

### Inscrição com controle de vagas

`POST /inscricoes` com `{ "eventoId": 3 }`

- Com vaga → **201** `{ "message": "Inscrição confirmada", "data": { ... } }`
- Lotado → **202** `{ "message": "Evento lotado. Você foi adicionado à lista de espera", "data": { "eventoId": 3, "posicao": 4 } }`
- Já inscrito → **409**; evento cancelado ou passado → **400**; outro evento no mesmo horário → **409**

### Cancelamento com promoção da fila

`PATCH /inscricoes/:id/cancelar`

- O 1º da fila vira inscrição `CONFIRMADO` com `origem: "LISTA_ESPERA"` e recebe a notificação `PROMOVIDO_DA_FILA`.
- Sem fila, a vaga volta para `vagasDisponiveis`.

### Cancelamento de evento pelo organizador

`PATCH /eventos/:id/cancelar` com `{ "motivo": "Chuva forte" }` (opcional)

```json
{
  "message": "Evento cancelado. Os participantes foram notificados.",
  "data": { "evento": { "status": "CANCELADO" }, "inscricoesCanceladas": 6, "removidosDaFila": 0 }
}
```
