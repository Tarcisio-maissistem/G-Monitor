import { TrendingDown, TrendingUp } from 'lucide-react'; // v0.2.0: setas desenhadas
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { formatBRL, formatBrDate, formatInt, formatPct } from '../../lib/masks';
import type { SellerRankingResponse, SellerRow2 } from '../../lib/reports';
import { PeriodoTag } from '../ui/PeriodoTag';
import { periodoCurto } from '../../lib/period';

// v0.2.4 (pedido do dono 31/12): o ranking pode ser visto por faturamento (padrao) ou por
// atendimentos (quantidade de vendas de cada vendedor).
type Ordem = 'faturamento' | 'atendimento';
const ORDEM_LABEL: Record<Ordem, string> = { faturamento: 'Faturamento', atendimento: 'Atendimentos' };

// Ranking por VENDEDOR (VENDAS.VENDEDOR), não pelo operador de caixa — decisão do dono
// 25/08. cobertura avisa quanto do faturamento tem vendedor identificado (64% na prod).
export function SellerRanking({ from, to, storeId }: { from: string; to: string; storeId?: string }): JSX.Element {
  const [todos, setTodos] = useState(false);
  const q = useQuery({
    queryKey: ['seller-ranking', from, to, storeId],
    queryFn: () => api<Omit<SellerRankingResponse, 'data'> & { data: SellerRow2[] }>(`/api/reports/dashboard/seller-ranking?from=${from}&to=${to}${storeId ? `&storeId=${storeId}` : ''}`),
  });
  const [ordem, setOrdem] = useState<Ordem>('faturamento');
  const porAtend = ordem === 'atendimento';
  const base = q.data?.data;
  // ordena aqui na tela (o servidor manda por faturamento); empate desempata pelo outro criterio
  const rows = useMemo(() => [...(base ?? [])].sort((a, b) => (porAtend ? b.vendas - a.vendas || b.total - a.total : b.total - a.total || b.vendas - a.vendas)), [base, porAtend]);
  const medida = (r: SellerRow2): number => (porAtend ? r.vendas : r.total);
  const maior = rows[0] ? medida(rows[0]) : 0;
  const totalAtend = rows.reduce((s, r) => s + r.vendas, 0);
  // v0.1.1 (30/12/2026): diz com QUAL periodo a seta ▲▼ compara — duvida real de cliente
  // ("por que 0% esta verde?"). O servidor ja devolvia periodoAnterior; a tela nao mostrava.
  const ant = q.data?.periodoAnterior;
  const comparadoCom = ant ? `${formatBrDate(ant.from)} a ${formatBrDate(ant.to)}` : '';

  return (
    <section className="bg-white rounded-xl shadow-sm border p-5">
      <div className="flex items-baseline justify-between mb-1 gap-2 flex-wrap">
        <h3 className="font-semibold text-slate-700">Ranking de Vendedores</h3>
        <PeriodoTag texto={periodoCurto({ from, to })} />
      </div>
      <div className="flex items-center justify-between mb-4 gap-2">
        {/* botao acima da coluna de totais: troca o criterio do ranking */}
        <div className="order-2 ml-auto flex gap-1 border rounded-lg p-0.5 bg-slate-50" role="group" aria-label="Ordenar ranking por">
          {(Object.keys(ORDEM_LABEL) as Ordem[]).map((o) => (
            <button key={o} type="button" aria-pressed={ordem === o} onClick={() => setOrdem(o)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${ordem === o ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500 hover:text-slate-800'}`}>
              {ORDEM_LABEL[o]}
            </button>
          ))}
        </div>
        {q.data && q.data.cobertura < 0.95 && (
          <span className="text-[11px] text-slate-400">{formatPct(q.data.cobertura * 100, 0)} com vendedor</span>
        )}
      </div>
      {/* legenda fixa (vale no celular, onde nao existe "passar o mouse") */}
      {comparadoCom && rows.length > 0 && (
        <p className="-mt-3 mb-4 text-[11px] text-slate-400"><TrendingUp size={11} className="inline -mt-0.5" aria-hidden /> <TrendingDown size={11} className="inline -mt-0.5" aria-hidden /> variação do faturamento em relação a {comparadoCom}</p>
      )}

      {q.isLoading ? (
        <div className="text-slate-400 text-sm py-4">Carregando...</div>
      ) : rows.length === 0 ? (
        <div className="text-slate-400 text-sm py-4 text-center">Nenhuma venda com vendedor no período.</div>
      ) : (
        <div className="space-y-3">
          {rows.slice(0, todos ? 100 : 8).map((r, i) => (
            <div key={r.seller ?? i}>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-xs text-slate-400 w-5 shrink-0">{i + 1}º</span>
                <span className="flex-1 min-w-0 truncate text-slate-700 font-medium">{r.seller}</span>
                {/* variacao vs periodo anterior de mesmo tamanho (doc do dono, Parte 4) */}
                {r.variacaoPct !== null && (
                  <span
                    // ao passar o mouse: periodo comparado + quanto o vendedor tinha vendido nele
                    title={comparadoCom ? `Comparado com ${comparadoCom}: vendeu ${formatBRL(r.totalAnterior)} naquele período` : undefined}
                    className={`text-[11px] shrink-0 ${comparadoCom ? 'cursor-help' : ''} ${r.variacaoPct >= 0 ? 'text-emerald-700' : 'text-red-700'}`}
                  >{r.variacaoPct >= 0 ? <TrendingUp size={12} className="inline -mt-0.5" aria-label="subiu" /> : <TrendingDown size={12} className="inline -mt-0.5" aria-label="caiu" />} {Math.abs(r.variacaoPct).toFixed(0)}%</span>
                )}
                <span className="text-slate-800 font-semibold w-24 text-right shrink-0">{porAtend ? formatInt(r.vendas) : formatBRL(r.total)}</span>
              </div>
              <div className="ml-7 text-[11px] text-slate-400 flex gap-3">
                {porAtend
                  ? <><span>{formatBRL(r.total)}</span><span>ticket {formatBRL(r.ticket)}</span><span>{formatPct(totalAtend > 0 ? (r.vendas / totalAtend) * 100 : 0, 0)} dos atendimentos</span></>
                  : <><span>{formatInt(r.vendas)} vendas</span><span>ticket {formatBRL(r.ticket)}</span><span>{formatPct(r.pct * 100, 0)} do total</span></>}
              </div>
              {/* barra proporcional ao 1º colocado — leitura rápida de quem puxa a venda */}
              <div className="mt-1 ml-7 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full" style={{ width: `${maior > 0 ? (medida(r) / maior) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
          {rows.length > 8 && (
            <button onClick={() => setTodos((v) => !v)} className="w-full text-center text-xs text-blue-600 hover:text-blue-800 pt-1">
              {todos ? 'ver menos' : `ver todos (${rows.length})`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
