-- Reserva de quadras (tabela que estava só no schema.prisma)
-- Escrita de forma idempotente: no banco do Supabase a tabela já existia (criada via db push),
-- então nada é recriado lá; em um banco novo tudo é criado normalmente.

DO $$ BEGIN
    CREATE TYPE "ReservaStatus" AS ENUM ('PENDENTE', 'CONFIRMADA', 'CANCELADA');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "reservas" (
    "id" SERIAL NOT NULL,
    "localId" INTEGER NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "dataHoraInicio" TIMESTAMP(3) NOT NULL,
    "dataHoraFim" TIMESTAMP(3) NOT NULL,
    "valorTotal" DECIMAL(10,2) NOT NULL,
    "status" "ReservaStatus" NOT NULL DEFAULT 'PENDENTE',
    "observacao" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reservas_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "reservas_localId_dataHoraInicio_dataHoraFim_idx" ON "reservas"("localId", "dataHoraInicio", "dataHoraFim");
CREATE INDEX IF NOT EXISTS "reservas_usuarioId_idx" ON "reservas"("usuarioId");

DO $$ BEGIN
    ALTER TABLE "reservas" ADD CONSTRAINT "reservas_localId_fkey" FOREIGN KEY ("localId") REFERENCES "locais"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    ALTER TABLE "reservas" ADD CONSTRAINT "reservas_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
