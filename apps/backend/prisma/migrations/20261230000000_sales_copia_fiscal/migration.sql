-- 30/12/2026: NF-e 55 que repete vendas de balcao ja contadas (ver src/agents/copiaFiscal.ts).
-- ADD COLUMN com DEFAULT constante e so metadado no Postgres (nao reescreve a tabela).
ALTER TABLE "sales" ADD COLUMN "copiaFiscal" BOOLEAN NOT NULL DEFAULT false;

-- Carga inicial: mesma regra do codigo, para todo o historico de todas as lojas.
UPDATE sales s SET "copiaFiscal" = true
WHERE trim(s."modelo") = '55'
  AND s."customerSourceId" IS NOT NULL AND s."customerSourceId" !~ '^0*$'
  AND EXISTS (
    SELECT 1 FROM sales v
    WHERE v."tenantId" = s."tenantId" AND v."storeId" = s."storeId"
      AND trim(v."modelo") = 'PV' AND v."cancelled" = false
      AND v."customerSourceId" = s."customerSourceId"
      AND v."saleDate" >= s."saleDate" - interval '15 days'
      AND v."saleDate" <= s."saleDate"
  );
