# Modelo de dados (DER)

Diagrama gerado a partir do banco real (PostgreSQL/Supabase). Arquivos: `docs/der.png` e `docs/der.svg`.

![DER](der.png)

## Versão em Mermaid

```mermaid
erDiagram
    usuarios ||--o{ lista_espera : "usuarioId - ON DELETE RESTRICT"
    eventos ||--o{ lista_espera : "eventoId - ON DELETE CASCADE"
    usuarios ||--o{ eventos : "organizadorId - ON DELETE RESTRICT"
    locais ||--o{ eventos : "localId - ON DELETE RESTRICT"
    categorias ||--o{ eventos : "categoriaId - ON DELETE RESTRICT"
    usuarios ||--o{ reservas : "usuarioId - ON DELETE RESTRICT"
    locais ||--o{ reservas : "localId - ON DELETE RESTRICT"
    usuarios ||--o{ inscricoes : "canceladaPorId - ON DELETE SET NULL"
    usuarios ||--o{ inscricoes : "usuarioId - ON DELETE RESTRICT"
    eventos ||--o{ inscricoes : "eventoId - ON DELETE CASCADE"
    usuarios ||--o{ avaliacoes : "usuarioId - ON DELETE RESTRICT"
    eventos ||--o{ avaliacoes : "eventoId - ON DELETE CASCADE"
    eventos ||--o{ notificacoes : "eventoId - ON DELETE SET NULL"
    usuarios ||--o{ notificacoes : "usuarioId - ON DELETE CASCADE"
    avaliacoes {
        int id PK
        int eventoId FK
        int usuarioId FK
        int nota
        text comentario
        timestamp criadoEm
        timestamp atualizadoEm
    }
    categorias {
        int id PK
        text nome UK
        text descricao
        text cor
        text icone
        boolean ativo
        timestamp criadoEm
        text imagemUrl
        timestamp atualizadoEm
    }
    eventos {
        int id PK
        text titulo
        text descricao
        text regras
        timestamp dataHora
        int duracaoMin
        int vagasTotal
        int vagasDisponiveis
        decimal preco
        Genero genero
        Nivel nivel
        int categoriaId FK
        int localId FK
        int organizadorId FK
        EventStatus status
        text motivoCancelamento
        timestamp canceladoEm
        text imagemUrl
        timestamp criadoEm
        timestamp atualizadoEm
    }
    inscricoes {
        int id PK
        int eventoId FK
        int usuarioId FK
        InscricaoStatus status
        OrigemInscricao origem
        timestamp dataInscricao
        timestamp checkinEm
        timestamp canceladaEm
        int canceladaPorId FK
        text observacao
        timestamp atualizadoEm
    }
    lista_espera {
        int id PK
        int eventoId FK
        int usuarioId FK
        int posicao
        timestamp dataEntrada
        timestamp notificadoEm
    }
    locais {
        int id PK
        text nome
        text endereco
        text bairro
        text cidade
        text cep
        int capacidade
        text tipo
        text_array comodidades
        text fotoUrl
        decimal precoHora
        boolean ativo
        timestamp criadoEm
        timestamp atualizadoEm
    }
    notificacoes {
        int id PK
        int usuarioId FK
        int eventoId FK
        TipoNotificacao tipo
        text titulo
        text mensagem
        timestamp lidaEm
        timestamp criadoEm
    }
    reservas {
        int id PK
        int localId FK
        int usuarioId FK
        timestamp dataHoraInicio
        timestamp dataHoraFim
        decimal valorTotal
        ReservaStatus status
        text observacao
        timestamp criadoEm
        timestamp atualizadoEm
    }
    usuarios {
        int id PK
        text nome
        text email UK
        text senha
        text telefone
        Role papel
        text fotoUrl
        text bio
        text bairro
        text posicao
        Vinculo vinculo
        timestamp criadoEm
        timestamp atualizadoEm
    }
```

## Regras garantidas pelo próprio banco

- **UNIQUE**: `usuarios.email`, `categorias.nome`, `(eventoId, usuarioId)` em inscrições, avaliações e lista de espera, `(eventoId, posicao)` na lista de espera (adiada até o fim da transação).
- **EXCLUDE (GiST)**: dois eventos não cancelados do mesmo local não podem ter horários sobrepostos; duas reservas não canceladas da mesma quadra também não.
- **CHECK**: e-mail minúsculo, tamanhos de nome/título, cor hexadecimal (`#RRGGBB`), nota de 1 a 5, vagas entre 0 e o total, preço ≥ 0, datas de cancelamento obrigatórias quando o status é cancelado, entre outros.
- **ON DELETE**: filhos de um evento (inscrições, avaliações, lista de espera) são apagados em cascata; notificações perdem só o vínculo com o evento (`SET NULL`); usuários, locais e categorias com histórico não podem ser apagados (`RESTRICT`).
- **Índices** em todas as chaves estrangeiras e nos filtros da API (status+data do evento, cidade+bairro, comodidades via GIN etc.).
- **`atualizadoEm`** é preenchido por gatilho em todas as tabelas, inclusive em alterações feitas fora do Prisma.
- **RLS** ligado em todas as tabelas, com política explícita que bloqueia os papéis `anon` e `authenticated` da API REST do Supabase (apenas a API Node acessa os dados).
