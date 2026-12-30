// v0.1.1 (30/12/2026) — "agora" no relogio de Brasilia, para decidir que DIA e hoje.
//
// O GDOOR manda a data da venda sem hora e ela e gravada como meia-noite de Brasilia
// (03:00 UTC do dia). O servidor decidia "hoje" pelo dia em UTC: das 21:00 as 23:59 de
// Brasilia o UTC ja esta no dia seguinte, entao "vendas de hoje" zerava, "ontem" mostrava o
// dia corrente, a meta do mes contava um dia a mais e, no ultimo dia do mes, a tela pulava
// para o mes seguinte. O dono da loja olha o painel justamente a noite.
//
// Devolve um Date cujo relogio UTC (getUTC*, setUTCHours) e a hora de parede de Brasilia.
// Use SO para descobrir dia/mes/ano de hoje — nao para comparar instantes.
export function agoraBR(base: Date = new Date()): Date {
  // formatToParts com timeZone resolve o fuso pela base da IANA (sem numero magico -3)
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(base);
  const n = (t: string) => Number(p.find((x) => x.type === t)!.value);
  return new Date(Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')));
}
