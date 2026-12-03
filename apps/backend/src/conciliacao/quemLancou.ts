import { Prisma, type PrismaClient } from '@prisma/client';
import type { ItemConciliado } from './matcher.js';

// Quem lancou cada inconsistencia da conciliacao (gestor da Casa J.Kastros, 24/09): "esse valor
// aqui, quem que era? Camila, Gilsa, Maria Eduarda...". Duas situacoes:
//  - SO NO SISTEMA: o pagamento esta no GDOOR -> a venda dele diz operador/vendedor/caixa. Certo.
//  - SO NA MAQUININHA: nao ha venda -> o operador PROVAVEL e quem vendia naquele caixa (PDV do
//    extrato) naquela hora. Marcado como provavel na tela, nunca como fato.

export interface QuemLancou {
  operador: string | null;
  vendedor: string | null;
  caixa: string | null;
  venda: string | null;   // numero da venda no GDOOR
  hora: number | null;    // hora da venda (o pagamento so tem data)
  provavel: boolean;
  // 02/12: venda lancada como TEF num caixa que estava SEM passar TEF (pinpad queimado, TEF
  // desligado no terminal). 'YYYY-MM-DD' do ultimo TEF valido daquele caixa antes desta venda.
  semTefDesde?: string | null;
}

/** Horas sem TEF no caixa a partir das quais a venda ganha a observacao "terminal sem TEF". */
export const HORAS_SEM_TEF = 24;

/**
 * Decide se o caixa estava sem TEF quando a venda foi lancada (pura, testada). Recebe os dois
 * instantes ja montados (data + hora do pagamento) e devolve o DIA do ultimo TEF valido quando
 * o intervalo passa do limite. A loja fecha ~12 h por noite; 24 h sem nenhum TEF num caixa que
 * vende TEF o dia todo so acontece com o TEF parado. Caso real: J.Kastros, 18 a 26/11/2026.
 */
export function semTefDesde(anterior: Date | null, quando: Date | null, limiteHoras = HORAS_SEM_TEF): string | null {
  if (!anterior || !quando) return null; // sem TEF anterior conhecido: caixa novo, nao afirma nada
  const horas = (quando.getTime() - anterior.getTime()) / 3_600_000;
  return horas >= limiteHoras ? anterior.toISOString().slice(0, 10) : null;
}

/**
 * Descobre qual caixa do GDOOR corresponde a cada PDV do extrato, pelo voto das transacoes que
 * CASARAM (pura, testada). O numero NAO serve: na J.Kastros o PDV 001 do portal e o caixa 002 do
 * GDOOR (999 de 999 em nov/2026) — casar pelo numero apontava a operadora do caixa errado.
 */
export function mapaPdvCaixa(pares: Array<{ pdv: string; caixa: string | null }>): Map<string, string> {
  const votos = new Map<string, Map<string, number>>();
  for (const { pdv, caixa } of pares) {
    if (!caixa) continue;
    const doPdv = votos.get(digitos(pdv)) ?? new Map<string, number>();
    doPdv.set(caixa, (doPdv.get(caixa) ?? 0) + 1);
    votos.set(digitos(pdv), doPdv);
  }
  const out = new Map<string, string>();
  for (const [pdv, cont] of votos) out.set(pdv, [...cont.entries()].sort((a, b) => b[1] - a[1])[0]![0]);
  return out;
}

const digitos = (s: string | null | undefined): string => String(s ?? '').replace(/\D/g, '').replace(/^0+/, '');

/** Operador mais frequente entre as vendas do caixa/hora (pura, testada). */
export function operadorProvavel(
  vendas: Array<{ operador: string | null; vendedor: string | null; caixa: string | null; hora: number | null }>,
  pdv: string, hora: number,
  /** caixa do GDOOR aprendido para este PDV (mapaPdvCaixa); sem ele, tenta o mesmo numero */
  caixaDoPdv?: string,
): QuemLancou | null {
  const naHora = vendas.filter((v) => v.hora === hora && v.operador);
  if (naHora.length === 0) return null;
  // caixa aprendido pelas transacoes casadas; sem ele, o de mesmo numero; senao, qualquer caixa
  const alvo = digitos(caixaDoPdv ?? pdv);
  const doCaixa = naHora.filter((v) => digitos(v.caixa) !== '' && digitos(v.caixa) === alvo);
  const base = doCaixa.length ? doCaixa : naHora;
  const cont = new Map<string, number>();
  for (const v of base) cont.set(v.operador!, (cont.get(v.operador!) ?? 0) + 1);
  const [operador] = [...cont.entries()].sort((a, b) => b[1] - a[1])[0]!;
  const ex = base.find((v) => v.operador === operador)!;
  return { operador, vendedor: null, caixa: doCaixa.length ? ex.caixa : null, venda: null, hora, provavel: true };
}

export async function anexarQuemLancou(
  prisma: PrismaClient, tenantId: string, problemas: ItemConciliado[],
  /** transacoes que casaram no mesmo periodo — ensinam qual caixa e cada PDV */
  conciliados: ItemConciliado[] = [],
): Promise<Array<ItemConciliado & { quem: QuemLancou | null }>> {
  if (problemas.length === 0) return [];
  // so no sistema: pagamento -> venda
  const idsPag = problemas.map((p) => p.sistema?.id).filter((x): x is string => !!x);
  // SQL direto: operador/caixa do pagamento sao colunas gravadas pelo sync em SQL cru (fora do model)
  const pags = idsPag.length ? await prisma.$queryRaw<Array<{
    id: string; operador: string | null; caixa: string | null;
    venda: string | null; s_operador: string | null; s_vendedor: string | null; s_caixa: string | null; s_hora: number | null;
  }>>(Prisma.sql`
    SELECT p.id, p.operador, p.caixa, s."sourceId" AS venda, s."operatorName" AS s_operador,
           s."sellerName" AS s_vendedor, s.caixa AS s_caixa, s."saleHour" AS s_hora
    FROM payments p LEFT JOIN sales s ON s.id = p."saleId"
    WHERE p."tenantId" = ${tenantId} AND p.id IN (${Prisma.join(idsPag)})`) : [];
  const porPag = new Map(pags.map((p) => [p.id, p]));

  // terminal sem TEF: ultimo TEF valido do MESMO caixa antes de cada venda "so no sistema".
  // Os proprios problemas ficam fora da busca (3 vendas seguidas sem TEF nao se validam entre si).
  // Janela de 45 dias para nao varrer o historico; hora malformada fica fora do cast.
  const ultimoTef = idsPag.length ? await prisma.$queryRaw<Array<{ id: string; quando: Date | null; anterior: Date | null }>>(Prisma.sql`
    SELECT p.id, (p."paymentDate"::date + p.hora::time) AS quando,
           (SELECT max(q."paymentDate"::date + q.hora::time) FROM payments q
             WHERE q."tenantId" = p."tenantId" AND q."storeId" = p."storeId" AND q.caixa = p.caixa
               AND upper(q.especie) LIKE 'TEF %' AND q.value > 0 AND q.hora ~ '^[0-9]{2}:[0-9]{2}:[0-9]{2}$'
               AND q.id NOT IN (${Prisma.join(idsPag)})
               AND q."paymentDate" >= p."paymentDate" - interval '45 days'
               AND (q."paymentDate"::date + q.hora::time) < (p."paymentDate"::date + p.hora::time)) AS anterior
    FROM payments p
    WHERE p."tenantId" = ${tenantId} AND p.id IN (${Prisma.join(idsPag)})
      AND p.caixa IS NOT NULL AND p.hora ~ '^[0-9]{2}:[0-9]{2}:[0-9]{2}$'`) : [];
  const semTef = new Map(ultimoTef.map((u) => [u.id, semTefDesde(u.anterior, u.quando)]));

  // PDV do extrato -> caixa do GDOOR, aprendido pelas transacoes casadas (amostra de 400 basta)
  const amostra = conciliados.filter((c) => c.extrato && c.sistema).slice(0, 400);
  const caixas = amostra.length ? await prisma.$queryRaw<Array<{ id: string; caixa: string | null }>>(Prisma.sql`
    SELECT p.id, p.caixa FROM payments p
    WHERE p."tenantId" = ${tenantId} AND p.id IN (${Prisma.join(amostra.map((c) => c.sistema!.id))})`) : [];
  const caixaDoPag = new Map(caixas.map((c) => [c.id, c.caixa]));
  const pdvCaixa = mapaPdvCaixa(amostra.map((c) => ({ pdv: c.extrato!.pdv, caixa: caixaDoPag.get(c.sistema!.id) ?? null })));

  // so na maquininha: vendas dos dias envolvidos (hora + caixa + operador)
  const dias = [...new Set(problemas.filter((p) => p.estado === 'so_no_extrato').map((p) => p.data))];
  const vendasDia = new Map<string, Array<{ operador: string | null; vendedor: string | null; caixa: string | null; hora: number | null }>>();
  for (const dia of dias) {
    const vs = await prisma.sale.findMany({
      where: { tenantId, cancelled: false, saleDate: { gte: new Date(`${dia}T00:00:00Z`), lte: new Date(`${dia}T23:59:59Z`) } },
      select: { operatorName: true, sellerName: true, caixa: true, saleHour: true },
    });
    vendasDia.set(dia, vs.map((v) => ({ operador: v.operatorName?.trim().toUpperCase() || null, vendedor: v.sellerName, caixa: v.caixa, hora: v.saleHour })));
  }

  return problemas.map((p) => {
    if (p.sistema) {
      const pg = porPag.get(p.sistema.id);
      return {
        ...p,
        quem: pg ? {
          operador: pg.s_operador?.trim().toUpperCase() || pg.operador || null,
          vendedor: pg.s_vendedor?.trim().toUpperCase() || null,
          caixa: pg.s_caixa ?? pg.caixa ?? null,
          venda: pg.venda ?? null,
          hora: pg.s_hora ?? null,
          provavel: false,
          semTefDesde: semTef.get(p.sistema.id) ?? null,
        } : null,
      };
    }
    if (p.extrato) {
      const hora = Number(String(p.extrato.hora ?? '').slice(0, 2));
      return { ...p, quem: Number.isFinite(hora) ? operadorProvavel(vendasDia.get(p.data) ?? [], p.extrato.pdv, hora, pdvCaixa.get(digitos(p.extrato.pdv))) : null };
    }
    return { ...p, quem: null };
  });
}
