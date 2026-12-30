// v0.1.2 (30/12/2026) — NF-e modelo 55 que so REPETE vendas de balcao ja contadas.
//
// Achado na auditoria de 30/12: a loja vende a prazo no balcao durante a semana (cada compra
// e um PV, ja contado) e depois emite UMA NF-e 55 somando tudo, que o GDOOR lanca como
// "Venda a vista / Dinheiro" no caixa 00. Contar a nota como venda nova dobrava o faturamento
// (5% a 8% ao mes numa loja) e inventava dinheiro que nunca entrou na gaveta.
//
// Regra escolhida pelo dono (opcao 1): a NF-e 55 e COPIA quando o MESMO cliente tem venda de
// balcao (PV, nao cancelada) nos 15 dias anteriores ate o dia da nota. NF-e de cliente sem
// compra no balcao continua valendo como venda direta. Cliente generico (000000 / vazio) nunca
// casa — senao toda nota para "consumidor" viraria copia.
//
// O resultado fica gravado em sales."copiaFiscal" para todos os relatorios filtrarem igual.
// v0.1.3 (30/12/2026): cast ::int no intervalo — sem ele a marcacao falhava em TODO sync com NF-e 55.
import { Prisma } from '@prisma/client';

export const DIAS_JANELA_COPIA = 15;

// Recalcula a marca das NF-e 55 da loja a partir de `desde` (so mexe em linha cujo valor muda).
// Devolve o SQL pronto; quem chama escolhe o cliente Prisma (pool de sync ou o normal).
export function sqlMarcarCopiasFiscais(tenantId: string, storeId: string, desde: Date): Prisma.Sql {
  return Prisma.sql`
    UPDATE sales s SET "copiaFiscal" = c.copia
    FROM (
      SELECT n.id, EXISTS (
        SELECT 1 FROM sales v
        WHERE v."tenantId" = n."tenantId" AND v."storeId" = n."storeId"
          AND trim(v."modelo") = 'PV' AND v."cancelled" = false
          AND v."customerSourceId" = n."customerSourceId"
          AND v."saleDate" >= n."saleDate" - make_interval(days => ${DIAS_JANELA_COPIA}::int)
          AND v."saleDate" <= n."saleDate"
      ) AS copia
      FROM sales n
      WHERE n."tenantId" = ${tenantId} AND n."storeId" = ${storeId}
        AND trim(n."modelo") = '55' AND n."saleDate" >= ${desde}
        -- cliente generico ou vazio nao casa com nada
        AND n."customerSourceId" IS NOT NULL AND n."customerSourceId" !~ '^0*$'
    ) c
    WHERE s.id = c.id AND s."copiaFiscal" IS DISTINCT FROM c.copia`;
}
