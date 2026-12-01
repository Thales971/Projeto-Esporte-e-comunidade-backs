-- Robustez do banco: imagens, datas de atualização, índices, restrições e políticas.
-- Idempotente: pode rodar em um banco novo ou no Supabase que já tem parte destes objetos.

-- ---------- Extensões (no schema "extensions", como recomenda o Supabase) ----------
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA extensions;

-- ---------- Novas colunas ----------
ALTER TABLE "categorias" ADD COLUMN IF NOT EXISTS "imagemUrl" TEXT;
ALTER TABLE "categorias" ADD COLUMN IF NOT EXISTS "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT (now() AT TIME ZONE 'UTC');
ALTER TABLE "locais" ADD COLUMN IF NOT EXISTS "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT (now() AT TIME ZONE 'UTC');
ALTER TABLE "avaliacoes" ADD COLUMN IF NOT EXISTS "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT (now() AT TIME ZONE 'UTC');
ALTER TABLE "inscricoes" ADD COLUMN IF NOT EXISTS "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT (now() AT TIME ZONE 'UTC');

-- Datas de atualização com valor padrão também nas tabelas antigas
ALTER TABLE "usuarios" ALTER COLUMN "atualizadoEm" SET DEFAULT (now() AT TIME ZONE 'UTC');
ALTER TABLE "eventos" ALTER COLUMN "atualizadoEm" SET DEFAULT (now() AT TIME ZONE 'UTC');
ALTER TABLE "reservas" ALTER COLUMN "atualizadoEm" SET DEFAULT (now() AT TIME ZONE 'UTC');

-- Preço do evento nunca nulo (0 = gratuito)
UPDATE "eventos" SET "preco" = 0 WHERE "preco" IS NULL;
ALTER TABLE "eventos" ALTER COLUMN "preco" SET NOT NULL;

-- ---------- Índices (chaves estrangeiras e filtros usados pela API) ----------
CREATE INDEX IF NOT EXISTS "usuarios_papel_idx" ON "usuarios"("papel");
CREATE INDEX IF NOT EXISTS "locais_cidade_bairro_idx" ON "locais"("cidade", "bairro");
CREATE INDEX IF NOT EXISTS "locais_comodidades_idx" ON "locais" USING GIN ("comodidades");
CREATE INDEX IF NOT EXISTS "eventos_categoriaId_idx" ON "eventos"("categoriaId");
CREATE INDEX IF NOT EXISTS "eventos_organizadorId_idx" ON "eventos"("organizadorId");
CREATE INDEX IF NOT EXISTS "eventos_status_dataHora_idx" ON "eventos"("status", "dataHora");
CREATE INDEX IF NOT EXISTS "inscricoes_usuarioId_idx" ON "inscricoes"("usuarioId");
CREATE INDEX IF NOT EXISTS "inscricoes_eventoId_status_idx" ON "inscricoes"("eventoId", "status");
CREATE INDEX IF NOT EXISTS "inscricoes_canceladaPorId_idx" ON "inscricoes"("canceladaPorId");
CREATE INDEX IF NOT EXISTS "avaliacoes_usuarioId_idx" ON "avaliacoes"("usuarioId");
CREATE INDEX IF NOT EXISTS "lista_espera_usuarioId_idx" ON "lista_espera"("usuarioId");
CREATE INDEX IF NOT EXISTS "notificacoes_eventoId_idx" ON "notificacoes"("eventoId");
CREATE INDEX IF NOT EXISTS "reservas_usuarioId_status_idx" ON "reservas"("usuarioId", "status");
DROP INDEX IF EXISTS "reservas_usuarioId_idx"; -- coberto pelo índice acima

-- ---------- Restrições CHECK ----------
CREATE OR REPLACE FUNCTION pg_temp.adicionar_check(tabela text, nome text, expressao text) RETURNS void AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = nome) THEN
        EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I CHECK (%s)', tabela, nome, expressao);
    END IF;
END;
$$ LANGUAGE plpgsql;

SELECT pg_temp.adicionar_check('usuarios', 'usuarios_email_check', '"email" = lower(btrim("email")) AND "email" LIKE ''%_@_%''');
SELECT pg_temp.adicionar_check('usuarios', 'usuarios_nome_check', 'char_length(btrim("nome")) BETWEEN 2 AND 120');
SELECT pg_temp.adicionar_check('categorias', 'categorias_nome_check', 'char_length(btrim("nome")) >= 2');
SELECT pg_temp.adicionar_check('categorias', 'categorias_cor_check', '"cor" ~ ''^#[0-9A-Fa-f]{6}$''');
SELECT pg_temp.adicionar_check('locais', 'locais_nome_check', 'char_length(btrim("nome")) >= 3');
SELECT pg_temp.adicionar_check('eventos', 'eventos_titulo_check', 'char_length(btrim("titulo")) BETWEEN 3 AND 120');
SELECT pg_temp.adicionar_check('eventos', 'eventos_cancelamento_check', '"status" <> ''CANCELADO'' OR "canceladoEm" IS NOT NULL');
SELECT pg_temp.adicionar_check('inscricoes', 'inscricoes_cancelamento_check', '"status" <> ''CANCELADO'' OR "canceladaEm" IS NOT NULL');
SELECT pg_temp.adicionar_check('avaliacoes', 'avaliacoes_comentario_check', '"comentario" IS NULL OR char_length("comentario") <= 1000');
SELECT pg_temp.adicionar_check('notificacoes', 'notificacoes_texto_check', 'char_length(btrim("titulo")) > 0 AND char_length(btrim("mensagem")) > 0');

-- ---------- Regras de agenda garantidas pelo banco ----------
-- Lista de espera: uma posição por evento (adiada até o fim da transação, para permitir reordenar a fila)
DO $$ BEGIN
    ALTER TABLE "lista_espera" ADD CONSTRAINT "lista_espera_eventoId_posicao_key" UNIQUE ("eventoId", "posicao") DEFERRABLE INITIALLY DEFERRED;
EXCEPTION WHEN duplicate_object OR duplicate_table THEN NULL;
END $$;

-- Reservas: a mesma quadra não pode ter duas reservas ativas com horários sobrepostos
DO $$ BEGIN
    ALTER TABLE "reservas" ADD CONSTRAINT "reservas_sem_sobreposicao" EXCLUDE USING gist (
        "localId" WITH =,
        tsrange("dataHoraInicio", "dataHoraFim") WITH &&
    ) WHERE ("status" <> 'CANCELADA');
EXCEPTION WHEN duplicate_object OR duplicate_table THEN NULL;
END $$;

-- Eventos: o mesmo local não pode ter dois eventos não cancelados com horários sobrepostos
DO $$ BEGIN
    ALTER TABLE "eventos" ADD CONSTRAINT "eventos_local_sem_sobreposicao" EXCLUDE USING gist (
        "localId" WITH =,
        tsrange("dataHora", "dataHora" + make_interval(mins => "duracaoMin")) WITH &&
    ) WHERE ("status" <> 'CANCELADO');
EXCEPTION WHEN duplicate_object OR duplicate_table THEN NULL;
END $$;

-- ---------- "atualizadoEm" preenchido também em updates feitos fora do Prisma ----------
CREATE OR REPLACE FUNCTION public.definir_atualizado_em() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    NEW."atualizadoEm" := now() AT TIME ZONE 'UTC';
    RETURN NEW;
END;
$$;

DO $$
DECLARE t text;
BEGIN
    FOREACH t IN ARRAY ARRAY['usuarios', 'categorias', 'locais', 'eventos', 'inscricoes', 'avaliacoes', 'reservas'] LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS %I ON %I', t || '_atualizado_em', t);
        EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION public.definir_atualizado_em()', t || '_atualizado_em', t);
    END LOOP;
END $$;

-- ---------- Supabase: acesso externo bloqueado de forma explícita ----------
-- A API (dona das tabelas) ignora RLS. Os papéis anon/authenticated da API REST do Supabase não leem nem gravam nada.
DO $$
DECLARE t text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        FOREACH t IN ARRAY ARRAY['_prisma_migrations', 'usuarios', 'categorias', 'locais', 'eventos', 'inscricoes', 'avaliacoes', 'lista_espera', 'notificacoes', 'reservas'] LOOP
            IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = t AND policyname = 'sem_acesso_pela_api_rest') THEN
                EXECUTE format('CREATE POLICY sem_acesso_pela_api_rest ON %I FOR ALL TO anon, authenticated USING (false) WITH CHECK (false)', t);
            END IF;
        END LOOP;
    END IF;
END $$;
