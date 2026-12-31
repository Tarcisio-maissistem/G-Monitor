import { TrendingDown, TrendingUp } from 'lucide-react'; // v0.2.0: setas desenhadas
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ResponsiveContainer, ComposedChart, Bar, Line, LabelList, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { api } from '../../lib/api';
import { Spinner } from '../Spinner';

interface RevenueBucket {
  label: string;
  current: number;
  previous: number;
}

interface RevenueComparisonResp {
  data: {
    granularity: 'annual' | 'semiannual' | 'monthly';
    buckets: RevenueBucket[];
    totals: { current: number; previous: number; growthPct: number };
  };
}

type Granularity = 'annual' | 'semiannual' | 'monthly';

const GRANULARITY_LABEL: Record<Granularity, string> = {
  annual: 'Anual',
  semiannual: 'Semestral',
  monthly: 'Mensal (semanas)',
};

// v0.2.4 (pedido do dono 31/12): porcentagem de aumento/queda escrita entre as duas colunas
// de cada periodo. Verde = subiu, vermelho = caiu (regua de cores dos relatorios).
function RotuloVariacao(p: { x?: number | string | undefined; y?: number | string | undefined; value?: number | string | null | undefined }): JSX.Element | null {
  if (p.value === null || p.value === undefined || p.value === '') return null;
  const pct = Number(p.value);
  if (!Number.isFinite(pct)) return null;
  const zero = Math.abs(pct) < 0.5;
  return (
    <text x={Number(p.x)} y={Number(p.y) - 7} textAnchor="middle" fill="currentColor"
      // empate (arredonda para 0%) fica neutro: 0% em verde ja confundiu cliente
      className={`gm-rotulo-var ${zero ? 'text-slate-500' : pct > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
      {zero ? '' : pct > 0 ? '+' : '−'}{Math.abs(pct).toFixed(0)}%
    </text>
  );
}

// Faturamento bruto sempre comparado com o MESMO periodo do ano passado (nao periodo
// anterior rolante) — pedido do dono 24/08. Mensal quebra o mes corrente em semanas.
export function RevenueYoYChart(): JSX.Element {
  const [granularity, setGranularity] = useState<Granularity>('annual');

  const r = useQuery({
    queryKey: ['revenue-comparison', granularity],
    queryFn: () => api<RevenueComparisonResp>(`/api/reports/dashboard/revenue-comparison?granularity=${granularity}`),
  });

  const totals = r.data?.data.totals;
  const positive = (totals?.growthPct ?? 0) >= 0;
  // sem base: ano passado zerado ou menor que 5% deste ano (historico ainda nao existia no sistema)
  const semBase = !!totals && (totals.previous <= 0 || totals.previous < totals.current * 0.05);

  // por periodo: topo = coluna mais alta (onde o rotulo se apoia) e a variacao. Sem base
  // (ano passado zerado ou menor que 5% deste ano) nao mostra porcentagem — mesma regra do total.
  const colunas = (r.data?.data.buckets ?? []).map((b) => {
    const temBase = b.previous > 0 && b.previous >= b.current * 0.05;
    return { ...b, topo: Math.max(b.current, b.previous), variacao: temBase ? ((b.current - b.previous) / b.previous) * 100 : null };
  });

  return (
    <section className="bg-white rounded-xl shadow-sm border p-5">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div>
          <h3 className="font-semibold text-slate-700">Faturamento Bruto vs Ano Passado</h3>
          <p className="text-xs text-slate-500">Comparado sempre com o mesmo período do ano anterior</p>
        </div>
        <div className="flex gap-1 border rounded-lg p-0.5 bg-slate-50">
          {(Object.keys(GRANULARITY_LABEL) as Granularity[]).map((g) => (
            <button
              key={g}
              onClick={() => setGranularity(g)}
              className={`px-3 py-1 text-xs font-medium rounded-md ${
                granularity === g ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {GRANULARITY_LABEL[g]}
            </button>
          ))}
        </div>
      </div>

      {r.isLoading && (
        <div className="h-64 flex items-center justify-center text-slate-400 text-sm gap-2">
          <Spinner className="h-3.5 w-3.5" /> Carregando...
        </div>
      )}
      {r.error && <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded p-3">{(r.error as Error).message}</div>}

      {r.data && (
        <>
          <div className={colunas.length > 6 ? 'gm-yoy-muitos' : ''}>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={colunas} margin={{ top: 22, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `R$ ${Math.round(v / 1000)}k`} />
              <Tooltip formatter={(v: number) => formatBRL(v)} />
              <Legend />
              {/* v0.2.4: ano passado em cinza apagado, este ano em laranja — diferenca visivel de longe */}
              <Bar dataKey="previous" name="Ano passado" fill="#94a3b8" radius={[3, 3, 0, 0]} />
              <Bar dataKey="current" name="Este ano" fill="#ff8a00" radius={[3, 3, 0, 0]} />
              {/* linha invisivel no topo de cada par: so serve de apoio para o rotulo da variacao */}
              <Line dataKey="topo" stroke="none" dot={false} activeDot={false} legendType="none" tooltipType="none" isAnimationActive={false}>
                <LabelList dataKey="variacao" content={RotuloVariacao} />
              </Line>
            </ComposedChart>
          </ResponsiveContainer>
          </div>

          {totals && (
            // v0.2.4: no celular os 3 totais viram linhas — em 3 colunas o valor quebrava no meio
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 mt-3 border-t pt-3">
              <div className="bg-slate-50 rounded-lg p-3 border flex items-baseline justify-between gap-3 sm:block">
                <div className="text-xs uppercase text-slate-500">Este ano</div>
                <div className="text-lg font-bold sm:mt-1 whitespace-nowrap text-slate-800">{formatBRL(totals.current)}</div>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 border flex items-baseline justify-between gap-3 sm:block">
                <div className="text-xs uppercase text-slate-500">Ano passado</div>
                <div className="text-lg font-bold sm:mt-1 whitespace-nowrap text-slate-800">{formatBRL(totals.previous)}</div>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 border flex items-baseline justify-between gap-3 sm:block">
                <div className="text-xs uppercase text-slate-500">Variação</div>
                <div className={`text-lg font-bold sm:mt-1 whitespace-nowrap ${semBase ? '' : positive ? 'text-emerald-700' : 'text-red-700'}`}>
                                    {/* v0.2.2: ano passado quase sem venda (loja nova no sistema) da porcentagem absurda —
                      mostra 'sem base' em vez de um numero que nao significa nada */}
                  {semBase ? <span className="text-slate-500 text-sm font-medium">Sem base para comparar</span> : <>
{positive ? <TrendingUp size={15} className="inline -mt-0.5" aria-label="subiu" /> : <TrendingDown size={15} className="inline -mt-0.5" aria-label="caiu" />} {Math.abs(totals.growthPct).toFixed(1)}%</>}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function formatBRL(n: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);
}
