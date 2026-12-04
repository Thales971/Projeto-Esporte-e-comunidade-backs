# Bateria de testes reais da API

Chama todas as rotas da API em sequência (cadastro, login, CRUDs, filtros, inscrições, reservas, avaliações, uploads, CORS e caractere nulo) e grava requisição, status e resposta de cada caso.

```bash
BASE_URL=http://localhost:3001/api node scripts/testes-api/run-tests.mjs saida.json
```

Rode contra um back-end local ligado a um banco de teste: a bateria cria, altera e apaga registros. Em produção use só consultas de leitura.

- `BASE_URL`: URL da API com `/api` (padrão `http://localhost:3001/api`).
- `TESTAR_UPLOAD=1`: inclui as rotas de upload (usa `imagem-teste.png`; exige o Storage configurado).
- `SENHA_SEED`: senha dos usuários de seed (padrão: a do README).

Os dados criados têm o prefixo "TESTE" e o script apaga o que consegue ao final. Em banco compartilhado, confira se sobraram registros "TESTE" e se o check-in do seed (inscrição 1) voltou ao estado original.
Nunca versionar o JSON bruto: use o de `resultados/`, que tem tokens e senhas mascarados.
