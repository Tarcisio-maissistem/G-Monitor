import { PeriodoTag } from '../ui/PeriodoTag';
// v0.2.2 (30/12/2026) — comparativo de documentos emitidos no periodo: NFC-e x NF-e x pre-venda.
// Pedido do dono: ficar ao lado de "Formas de Pagamento". Barras (e nao pizza) de proposito:
// os tres NAO sao fatias de um total — a NFC-e feita de um PV e a NF-e copia repetem a mesma venda.
import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip } from 'recharts';
import { formatBRL, formatInt } from '../../lib/masks';

interface Doc { count: number; total: number; copias: number }
export interface DocumentosProps { nfce: Doc; nfe: Doc; pv: Doc }

// `fill` usa as cores de fabrica que o tema troca por tinta com hachura (styles.css);
// `ponto` e a cor cheia equivalente, para a bolinha da lista.
const LINHAS: Array<{ key: keyof DocumentosProps; label: string; unidade: string; fill: string; ponto: string }> = [
  { key: 'pv', label: 'Pré-vendas (PV)', unidade: 'pré-vendas', fill: '#3b82f6', ponto: '#3f7fe0' },
  { key: 'nfce', label: 'NFC-e', unidade: 'cupons', fill: '#93c5fd', ponto: '#6fa2ee' },
  { key: 'nfe', label: 'NF-e', unidade: 'notas', fill: '#cbd5e1', ponto: '#8fa3a8' },
];

export function DocumentosComparativo({ docs, periodo }: { docs: DocumentosProps; periodo?: string }): JSX.Element {
  const maior = Math.max(docs.pv.total, docs.nfce.total, docs.nfe.total);
  const data = LINHAS.map((l) => ({ ...l, total: docs[l.key].total }));
  return (
    <section className="bg-white rounded-xl shadow-sm border p-5 min-w-0">
      <div className="flex items-baseline justify-between gap-2 flex-wrap"><h3 className="font-semibold text-slate-700">Documentos emitidos</h3>{periodo && <PeriodoTag texto={periodo} />}</div>
      <p className="text-xs text-slate-500 mb-4">Sem os cancelados. Os valores não se somam: a NFC-e de uma pré-venda repete a mesma venda.</p>
      {maior <= 0 ? (
        <div className="h-64 flex items-center justify-center text-slate-400 text-sm">Sem documentos no período.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 items-center">
          <div className="space-y-3">
            {LINHAS.map((l) => {
              const d = docs[l.key];
              return (
                <div key={l.key}>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: l.ponto }} />
                    <span className="text-sm text-slate-600 flex-1 min-w-0 truncate">{l.label}</span>
                    <span className="text-sm font-medium text-slate-700 text-right shrink-0">{formatBRL(d.total)}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 pl-[18px]">
                    <div className="flex-1 bg-slate-100 rounded-full h-2">
                      <div className="h-2 rounded-full" style={{ width: `${((d.total / maior) * 100).toFixed(1)}%`, background: l.ponto }} />
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 pl-[18px] truncate">
                    {formatInt(d.count)} {l.unidade}
                    {l.key === 'nfe' && d.copias > 0 ? ` · ${formatInt(d.copias)} cópias de venda de balcão` : ''}
                  </div>
                </div>
              );
            })}
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <XAxis dataKey="label" tick={{ fontSize: 11 }} tickFormatter={(v: string) => v.replace(' (PV)', '')} interval={0} />
              <YAxis tick={{ fontSize: 11 }} width={44} tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} />
              <Tooltip formatter={(v: number) => formatBRL(v)} cursor={{ fillOpacity: 0.08 }} />
              <Bar dataKey="total" name="Valor" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                {data.map((d) => <Cell key={d.key} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
