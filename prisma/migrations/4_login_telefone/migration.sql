-- Login por telefone: o número fica só com dígitos e não pode se repetir
-- (idempotente: pode rodar de novo sem erro)
UPDATE "usuarios" SET "telefone" = regexp_replace("telefone", '\D', '', 'g') WHERE "telefone" ~ '\D';

CREATE UNIQUE INDEX IF NOT EXISTS "usuarios_telefone_key" ON "usuarios"("telefone");
