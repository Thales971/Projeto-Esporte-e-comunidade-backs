-- Regras de negócio garantidas também pelo banco (CHECK) + proteção da tabela de controle do Prisma.
-- Idempotente: só cria a restrição se ela ainda não existir.

CREATE OR REPLACE FUNCTION pg_temp.adicionar_check(tabela text, nome text, expressao text) RETURNS void AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = nome) THEN
        EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I CHECK (%s)', tabela, nome, expressao);
    END IF;
END;
$$ LANGUAGE plpgsql;

SELECT pg_temp.adicionar_check('eventos', 'eventos_vagas_check', '"vagasTotal" > 0 AND "vagasDisponiveis" >= 0 AND "vagasDisponiveis" <= "vagasTotal"');
SELECT pg_temp.adicionar_check('eventos', 'eventos_duracao_check', '"duracaoMin" > 0 AND "duracaoMin" <= 1440');
SELECT pg_temp.adicionar_check('eventos', 'eventos_preco_check', '"preco" IS NULL OR "preco" >= 0');
SELECT pg_temp.adicionar_check('avaliacoes', 'avaliacoes_nota_check', '"nota" BETWEEN 1 AND 5');
SELECT pg_temp.adicionar_check('lista_espera', 'lista_espera_posicao_check', '"posicao" > 0');
SELECT pg_temp.adicionar_check('locais', 'locais_capacidade_check', '"capacidade" IS NULL OR "capacidade" > 0');
SELECT pg_temp.adicionar_check('locais', 'locais_preco_hora_check', '"precoHora" IS NULL OR "precoHora" >= 0');
SELECT pg_temp.adicionar_check('inscricoes', 'inscricoes_checkin_check', '"checkinEm" IS NULL OR "status" = ''PRESENTE''');
SELECT pg_temp.adicionar_check('reservas', 'reservas_periodo_check', '"dataHoraFim" > "dataHoraInicio"');
SELECT pg_temp.adicionar_check('reservas', 'reservas_valor_check', '"valorTotal" >= 0');

-- No Supabase as tabelas do schema public ficam expostas pela API REST (chave publishable).
-- Com RLS ligado e sem policies, ninguém de fora lê ou altera; o back-end (dono das tabelas) continua acessando.
ALTER TABLE IF EXISTS "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "usuarios" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "categorias" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "locais" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "eventos" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "inscricoes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "avaliacoes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "lista_espera" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "notificacoes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "reservas" ENABLE ROW LEVEL SECURITY;
