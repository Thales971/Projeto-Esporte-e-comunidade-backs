-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ORGANIZADOR', 'PARTICIPANTE');

-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('ATIVO', 'CANCELADO', 'FINALIZADO');

-- CreateEnum
CREATE TYPE "InscricaoStatus" AS ENUM ('CONFIRMADO', 'CANCELADO', 'PRESENTE');

-- CreateEnum
CREATE TYPE "OrigemInscricao" AS ENUM ('DIRETA', 'LISTA_ESPERA');

-- CreateEnum
CREATE TYPE "Genero" AS ENUM ('MISTO', 'FEMININO', 'MASCULINO');

-- CreateEnum
CREATE TYPE "Nivel" AS ENUM ('LIVRE', 'INICIANTE', 'INTERMEDIARIO', 'AVANCADO');

-- CreateEnum
CREATE TYPE "Vinculo" AS ENUM ('MENSALISTA', 'AVULSO');

-- CreateEnum
CREATE TYPE "TipoNotificacao" AS ENUM ('INSCRICAO_CONFIRMADA', 'LISTA_ESPERA', 'PROMOVIDO_DA_FILA', 'INSCRICAO_CANCELADA', 'EVENTO_CANCELADO');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "telefone" TEXT,
    "papel" "Role" NOT NULL DEFAULT 'PARTICIPANTE',
    "fotoUrl" TEXT,
    "bio" TEXT,
    "bairro" TEXT,
    "posicao" TEXT,
    "vinculo" "Vinculo" NOT NULL DEFAULT 'AVULSO',
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categorias" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "cor" TEXT NOT NULL DEFAULT '#3B82F6',
    "icone" TEXT NOT NULL DEFAULT 'sport',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "locais" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "endereco" TEXT NOT NULL,
    "bairro" TEXT,
    "cidade" TEXT NOT NULL,
    "cep" TEXT NOT NULL,
    "capacidade" INTEGER,
    "tipo" TEXT NOT NULL DEFAULT 'Quadra',
    "comodidades" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "fotoUrl" TEXT,
    "precoHora" DECIMAL(10,2),
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "locais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "eventos" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "regras" TEXT,
    "dataHora" TIMESTAMP(3) NOT NULL,
    "duracaoMin" INTEGER NOT NULL DEFAULT 60,
    "vagasTotal" INTEGER NOT NULL,
    "vagasDisponiveis" INTEGER NOT NULL,
    "preco" DECIMAL(10,2) DEFAULT 0,
    "genero" "Genero" NOT NULL DEFAULT 'MISTO',
    "nivel" "Nivel" NOT NULL DEFAULT 'LIVRE',
    "categoriaId" INTEGER NOT NULL,
    "localId" INTEGER NOT NULL,
    "organizadorId" INTEGER NOT NULL,
    "status" "EventStatus" NOT NULL DEFAULT 'ATIVO',
    "motivoCancelamento" TEXT,
    "canceladoEm" TIMESTAMP(3),
    "imagemUrl" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "eventos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inscricoes" (
    "id" SERIAL NOT NULL,
    "eventoId" INTEGER NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "status" "InscricaoStatus" NOT NULL DEFAULT 'CONFIRMADO',
    "origem" "OrigemInscricao" NOT NULL DEFAULT 'DIRETA',
    "dataInscricao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "checkinEm" TIMESTAMP(3),
    "canceladaEm" TIMESTAMP(3),
    "canceladaPorId" INTEGER,
    "observacao" TEXT,

    CONSTRAINT "inscricoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "avaliacoes" (
    "id" SERIAL NOT NULL,
    "eventoId" INTEGER NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "nota" INTEGER NOT NULL,
    "comentario" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "avaliacoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lista_espera" (
    "id" SERIAL NOT NULL,
    "eventoId" INTEGER NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "posicao" INTEGER NOT NULL,
    "dataEntrada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notificadoEm" TIMESTAMP(3),

    CONSTRAINT "lista_espera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notificacoes" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "eventoId" INTEGER,
    "tipo" "TipoNotificacao" NOT NULL,
    "titulo" TEXT NOT NULL,
    "mensagem" TEXT NOT NULL,
    "lidaEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notificacoes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "categorias_nome_key" ON "categorias"("nome");

-- CreateIndex
CREATE INDEX "eventos_localId_dataHora_idx" ON "eventos"("localId", "dataHora");

-- CreateIndex
CREATE INDEX "eventos_dataHora_idx" ON "eventos"("dataHora");

-- CreateIndex
CREATE UNIQUE INDEX "inscricoes_eventoId_usuarioId_key" ON "inscricoes"("eventoId", "usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "avaliacoes_eventoId_usuarioId_key" ON "avaliacoes"("eventoId", "usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "lista_espera_eventoId_usuarioId_key" ON "lista_espera"("eventoId", "usuarioId");

-- CreateIndex
CREATE INDEX "notificacoes_usuarioId_lidaEm_idx" ON "notificacoes"("usuarioId", "lidaEm");

-- AddForeignKey
ALTER TABLE "eventos" ADD CONSTRAINT "eventos_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "categorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eventos" ADD CONSTRAINT "eventos_localId_fkey" FOREIGN KEY ("localId") REFERENCES "locais"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eventos" ADD CONSTRAINT "eventos_organizadorId_fkey" FOREIGN KEY ("organizadorId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscricoes" ADD CONSTRAINT "inscricoes_eventoId_fkey" FOREIGN KEY ("eventoId") REFERENCES "eventos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscricoes" ADD CONSTRAINT "inscricoes_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscricoes" ADD CONSTRAINT "inscricoes_canceladaPorId_fkey" FOREIGN KEY ("canceladaPorId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_eventoId_fkey" FOREIGN KEY ("eventoId") REFERENCES "eventos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lista_espera" ADD CONSTRAINT "lista_espera_eventoId_fkey" FOREIGN KEY ("eventoId") REFERENCES "eventos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lista_espera" ADD CONSTRAINT "lista_espera_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notificacoes" ADD CONSTRAINT "notificacoes_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notificacoes" ADD CONSTRAINT "notificacoes_eventoId_fkey" FOREIGN KEY ("eventoId") REFERENCES "eventos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Restrições de regra de negócio no próprio banco (o Prisma não gera CHECK sozinho)
ALTER TABLE "eventos" ADD CONSTRAINT "eventos_vagas_check" CHECK ("vagasTotal" > 0 AND "vagasDisponiveis" >= 0 AND "vagasDisponiveis" <= "vagasTotal");
ALTER TABLE "eventos" ADD CONSTRAINT "eventos_duracao_check" CHECK ("duracaoMin" > 0 AND "duracaoMin" <= 1440);
ALTER TABLE "eventos" ADD CONSTRAINT "eventos_preco_check" CHECK ("preco" IS NULL OR "preco" >= 0);
ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_nota_check" CHECK ("nota" BETWEEN 1 AND 5);
ALTER TABLE "lista_espera" ADD CONSTRAINT "lista_espera_posicao_check" CHECK ("posicao" > 0);
ALTER TABLE "locais" ADD CONSTRAINT "locais_capacidade_check" CHECK ("capacidade" IS NULL OR "capacidade" > 0);
ALTER TABLE "locais" ADD CONSTRAINT "locais_preco_hora_check" CHECK ("precoHora" IS NULL OR "precoHora" >= 0);
-- Check-in só existe em inscrição com presença confirmada
ALTER TABLE "inscricoes" ADD CONSTRAINT "inscricoes_checkin_check" CHECK ("checkinEm" IS NULL OR "status" = 'PRESENTE');
