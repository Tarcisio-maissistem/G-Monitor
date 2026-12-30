// v0.1.1 (30/12/2026) — periodo anterior de MESMO tamanho, usado em "vs periodo anterior"
// (sales-comparison) e na seta ▲▼ do ranking de vendedores.
//
// BUG que isto corrige (auditoria 30/12): o calculo antigo era
//   days = round((to - from) / 1 dia) + 1
// Como `to` e 23:59:59 do ultimo dia, a diferenca ja arredonda para o numero de dias
// (01/11 a 30/11 = 29,99999 -> 30) e o "+ 1" somava um dia a mais: novembro (30 dias) era
// comparado com 01/10 a 31/10 (31 dias). Todo mundo parecia ~3% pior no mes, ~12% na semana
// e ~50% quando o filtro era de 1 dia.
const DIA_MS = 86_400_000;

export function periodoAnterior(from: Date, to: Date): { prevFrom: Date; prevTo: Date; days: number } {
  // floor + 1 = dias do calendario tocados pelo periodo; vale tambem quando `to` e "agora"
  // (meio do dia), caso em que o round antigo ainda oscilava entre um valor e outro
  const days = Math.max(1, Math.floor((to.getTime() - from.getTime()) / DIA_MS) + 1);
  // termina 1 ms antes do periodo atual (23:59:59.999 do dia anterior)
  const prevTo = new Date(from.getTime() - 1);
  // comeca `days` dias antes do inicio do periodo atual, na mesma hora de `from`
  const prevFrom = new Date(from.getTime() - days * DIA_MS);
  return { prevFrom, prevTo, days };
}
