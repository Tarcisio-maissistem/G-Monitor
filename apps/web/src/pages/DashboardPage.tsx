import { Hourglass } from 'lucide-react'; // v0.2.0: icones desenhados no lugar de emoji
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { formatBRL, formatBrDate, formatCompactBRL, formatInt } from '../lib/masks';
import { currentMonthRange, monthLabel, periodoCurto, todayIso, type DateRange } from '../lib/period';
import type { DashTodayResponse } from '../lib/reports';
import { semDado, SEM_DADO, SEM_DADO_SUB } from '../lib/reports';
import { buildWhatsAppResumo } from '../lib/whatsapp';
import {
  PageContainer, PageHeader, KpiRow, KpiCard, QueryState, CopyWhatsAppButton, DateRangeFilter, PeriodoTag,
} from '../components/ui';
import { AgentStatus } from '../components/dashboard/AgentStatus';
import { MetaSection } from '../components/dashboard/MetaSection';
import { RevenueYoYChart } from '../components/dashboard/RevenueYoYChart';
import { PaymentMethodsChart } from '../components/dashboard/PaymentMethodsChart';
import { DocumentosComparativo } from '../components/dashboard/DocumentosComparativo';
import { PeakHoursChart } from '../components/dashboard/PeakHoursChart';
import { SellerRanking } from '../components/dashboard/SellerRanking';
import { FinancialPosition, QuemCobrarPrimeiro } from '../components/dashboard/FinancialPosition';
import { WeekdayChart } from '../components/dashboard/WeekdayChart';
import { Inadimplencia } from '../components/dashboard/Inadimplencia';
import { EntradasSaidasChart } from '../components/dashboard/EntradasSaidasChart';
import { payStyle } from '../lib/paymentColors';

interface SalesSummary {
  data: { quantity: number; total: number; ticket: number; workingDays: number; uniqueCustomers: number };
  meta: { lastSyncedAt: string | null; stalenessSeconds: number | null; agentsOffline: string[] };
}
interface AbcProducts {
  data: { rows: { productCode: string | null; description: string | null; quantity: number; value: number; accPct: number; klass: 'A' | 'B' | 'C' }[]; grandTotal: number };
}
interface SalesByPayment {
  data: {
    rows: { paymentType: string; kind: string; total: number; count: number; pct: number }[];
    byKind: { kind: string; total: number; count: number; pct: number }[]; // agregado por forma canônica
    grandTotal: number;
  };
}

// Secao inteira que depende de uma tabela ainda nao sincronizada: caixa neutra com "—",
// em vez de grafico vazio/zerado que parece "a loja nao vendeu" (dono 28/08).
function SemDadoBox({ titulo, tabela }: { titulo: string; tabela: string }): JSX.Element {
  return (
    <section className="bg-white rounded-xl shadow-sm border p-5">
      <h3 className="font-semibold text-slate-700">{titulo}</h3>
      <div className="h-32 flex flex-col items-center justify-center text-slate-400">
        <span className="text-3xl font-bold">—</span>
        <span className="text-xs mt-1">ainda não sincronizado ({tabela})</span>
      </div>
    </section>
  );
}

const KLASS_COLOR: Record<string, string> = { A: 'text-green-700 bg-green-50', B: 'text-blue-700 bg-blue-50', C: 'text-slate-600 bg-slate-50' };

// Dashboard reorganizado 26/08 (pedido do dono: estava "bagunçado"). Topo = totais do
// período que interessam ao empresário (vendido / recebido / contas); depois pico de
// horário, ranking por VENDEDOR (não caixa), formas de pagamento e curva ABC.
export function DashboardPage(): JSX.Element {
  // Filtro de data (pedido do dono 26/08): abre no mês atual (dia 1..hoje, regra de 23/08),
  // mas o usuário pode escolher qualquer período — todos os blocos abaixo seguem o filtro,
  // exceto "Horário de pico" (sempre últimos 7 dias, decisão do dono).
  const [range, setRange] = useState<DateRange>(() => currentMonthRange());
  const { from, to } = range;
  const qs = `from=${from}&to=${to}`;
  const padrao = currentMonthRange();
  const ehMesAtual = padrao.from === from && padrao.to === to;
  // rótulo do período: "agosto/2026" quando é o mês atual, senão "01/08 a 15/08"
  const mesLabel = ehMesAtual ? monthLabel() : `${formatBrDate(from)} a ${formatBrDate(to)}`;

  // v0.2.4: periodo analisado, mostrado em cada cartao (pedido do dono 31/12)
  const per = periodoCurto(range);

  const today = useQuery({ queryKey: ['dash-today', from, to], queryFn: () => api<DashTodayResponse>(`/api/reports/dashboard/today?${qs}`) });
  const summary = useQuery({ queryKey: ['sales-summary', from, to], queryFn: () => api<SalesSummary>(`/api/reports/sales-summary?${qs}`) });
  const payments = useQuery({ queryKey: ['sales-by-payment', from, to], queryFn: () => api<SalesByPayment>(`/api/reports/sales-by-payment?${qs}`) });
  const abc = useQuery({ queryKey: ['abc-products', from, to], queryFn: () => api<AbcProducts>(`/api/reports/abc-products?${qs}`) });

  const t = today.data;
  const s = summary.data?.data;
  // "—" quando a tabela de origem ainda nao sincronizou nesta loja (regra do dono 28/08:
  // zero nunca pode parecer fato quando o dado nao chegou).
  const meta = today.data?.meta;
  const falta = (tabela: Parameters<typeof semDado>[1]): boolean => semDado(meta, tabela);
  const v = (tabela: Parameters<typeof semDado>[1], valor: string): string => (falta(tabela) ? SEM_DADO : valor);
  const sub = (tabela: Parameters<typeof semDado>[1], texto: string): string => (falta(tabela) ? SEM_DADO_SUB : texto);

  const whatsapp = buildWhatsAppResumo({
    titulo: `Resumo de ${mesLabel}`,
    emoji: '📊',
    linhas: [
      { label: '💰 Vendido', value: t?.vendido.total ?? 0, bold: true },
      { label: '🧾 Recebido em caixa', value: t?.recebidoCaixa.total ?? 0 },
      { label: '📥 Contas recebidas', value: t?.contasRecebidas.total ?? 0 },
      { label: '📤 Contas pagas', value: t?.contasPagas.total ?? 0 },
      { label: '🛒 Vendas', value: s ? formatInt(s.quantity) : '0' },
      { label: '🎫 Ticket médio', value: s?.ticket ?? 0 },
    ],
  });

  return (
    <PageContainer>
      <PageHeader
        title={`Resumo de ${mesLabel}`}
        subtitle="Os números do período — vendas, caixa e contas."
        actions={<CopyWhatsAppButton text={whatsapp} disabled={!t} />}
      />
      <DateRangeFilter value={range} onChange={setRange} />

      {/* Status do agente: última sincronização + botão Atualizar (no lugar do alerta seco
          de "agente offline"). Detalhes de caixa ficam na tela de Fluxo de Caixa. */}
      <AgentStatus meta={today.data?.meta} />
      {/* v0.2.1 (30/12/2026): aviso de NFC-e emitida direto no caixa REMOVIDO a pedido do dono —
          a NFC-e direta ja entra no faturamento e no caixa; o aviso so fazia barulho. */}

      {/* Histórico ainda subindo: o agente sincroniza do mais ANTIGO pro mais novo, então uma
          loja recém-instalada mostra R$ 0 no mês atual. Sem este aviso o card parece dizer que
          a loja não vendeu nada (pedido do dono 27/08). */}
      {t && t.vendido.count === 0 && t.dadosAte && t.dadosAte < t.periodo.from && (
        <div className="bg-sky-50 border border-sky-200 text-sky-900 px-4 py-2.5 rounded-lg text-sm">
          <Hourglass size={14} className="inline -mt-0.5 shrink-0" aria-hidden /> Ainda estamos trazendo o histórico desta loja. O sistema já tem vendas até{' '}
          <strong>{formatBrDate(t.dadosAte)}</strong> — por isso o período escolhido aparece zerado.
          Não é que a loja não vendeu: o dado ainda não chegou.
        </div>
      )}

      {/* Totais do período — o que o dono pediu em primeiro plano */}
      <QueryState query={today}>
        <KpiRow cols={4}>
          <KpiCard periodo={per}
            label="Vendido"
            info="Tudo que a loja vendeu no período: pré-vendas e notas fiscais (NF-e). A NFC-e gerada a partir de uma pré-venda não conta de novo. Não é o que entrou no caixa — veja ‘Recebido em caixa’."
            value={v('sales', formatCompactBRL(t?.vendido.total ?? 0))}
            tone="blue"
            highlight
            sub={
              falta('sales') ? SEM_DADO_SUB
                : t && t.vendido.count === 0 && t.dadosAte && t.dadosAte < t.periodo.from
                ? `sincronizando — dados até ${formatBrDate(t.dadosAte)}`
                : `${formatInt(t?.vendido.count ?? 0)} vendas · ${formatBRL(t?.vendido.total ?? 0)}`
            }
          />
          <KpiCard periodo={per} label="Recebido em caixa" info="Dinheiro que de fato entrou no caixa no período (dinheiro, PIX, cartão e recebimentos). Venda a prazo/fiado só entra aqui quando o cliente paga." value={v('payments', formatCompactBRL(t?.recebidoCaixa.total ?? 0))} tone="emerald" sub={sub('payments', formatBRL(t?.recebidoCaixa.total ?? 0))} />
          <KpiCard periodo={per} label="Contas recebidas" info="Contas a receber que foram baixadas (pagas pelo cliente) dentro do período, somando o valor recebido." value={v('receivables', formatCompactBRL(t?.contasRecebidas.total ?? 0))} tone="emerald" sub={sub('receivables', `${formatInt(t?.contasRecebidas.count ?? 0)} baixas`)} />
          <KpiCard periodo={per} label="Contas pagas" info="Contas a pagar que foram baixadas (pagas a fornecedores e despesas) dentro do período." value={v('payables', formatCompactBRL(t?.contasPagas.total ?? 0))} tone="red" sub={sub('payables', `${formatInt(t?.contasPagas.count ?? 0)} baixas`)} />
        </KpiRow>
      </QueryState>

      {/* v0.2.1 (30/12/2026): documentos emitidos por tipo — pedido do dono. Sao contagens de
          documento, nao parcelas do faturamento (NFC-e de PV e NF-e copia repetem a mesma venda). */}
      {t?.documentos && !falta('sales') && (
        <KpiRow cols={3}>
          <KpiCard periodo={per} label="NFC-e" info="Cupons fiscais (NFC-e) emitidos no período, sem os cancelados. A NFC-e gerada a partir de uma pré-venda repete a mesma venda — por isso este valor não se soma ao das pré-vendas."
            value={formatBRL(t.documentos.nfce.total)} sub={`${formatInt(t.documentos.nfce.count)} cupons`} compact />
          <KpiCard periodo={per} label="NF-e" info="Notas fiscais modelo 55 emitidas no período, sem as canceladas. As que só repetem vendas de balcão já contadas aparecem como ‘cópias’ e ficam fora do faturamento."
            value={formatBRL(t.documentos.nfe.total)} sub={`${formatInt(t.documentos.nfe.count)} notas${t.documentos.nfe.copias > 0 ? ` · ${formatInt(t.documentos.nfe.copias)} cópias` : ''}`} compact />
          <KpiCard periodo={per} label="Pré-vendas (PV)" info="Vendas de balcão registradas como pré-venda no período, sem as canceladas."
            value={formatBRL(t.documentos.pv.total)} sub={`${formatInt(t.documentos.pv.count)} pré-vendas`} compact />
        </KpiRow>
      )}

      {/* Meta do mês morava numa guia própria; virou seção do dashboard (dono 01/09), com
          comparativo do mesmo ponto do mês anterior e comemoração ao bater a meta. */}
      {!falta('sales') && <MetaSection />}

      {/* Onda 1 dos cards do Gdoor Relatórios antigo (26/08): hoje × ontem com a variação já
          calculada, e o caixa em duas verdades — contábil (registrado) × físico (contado). */}
      {t && (
        <KpiRow cols={2}>
          <KpiCard periodo={`hoje, ${formatBrDate(todayIso())}`}
            label="Hoje × ontem" info="Vendido hoje comparado com o dia de ontem. A porcentagem já vem calculada: com + vendeu mais, com − vendeu menos. Não depende do filtro de datas."
            value={v('sales', formatCompactBRL(t.hojeOntem.hoje.total))}
            tone={falta('sales') || t.hojeOntem.variacaoPct == null ? 'default' : t.hojeOntem.variacaoPct >= 0 ? 'emerald' : 'red'}
            compact
            sub={
              falta('sales') ? SEM_DADO_SUB
                : t.hojeOntem.variacaoPct == null
                ? `${formatInt(t.hojeOntem.hoje.count)} vendas hoje · ontem sem venda`
                : `${t.hojeOntem.variacaoPct >= 0 ? '+' : '−'}${Math.abs(t.hojeOntem.variacaoPct).toFixed(1)}% vs ontem (${formatBRL(t.hojeOntem.ontem.total)})`
            }
          />
          <KpiCard periodo={per}
            label="Caixa físico (contado)" info="O que o operador CONTOU ao fechar o caixa, somado no período. ‘Quebra’ é a diferença para o que o sistema esperava: negativa = faltou, positiva = sobrou. A quebra nunca altera o faturamento."
            value={falta('cashClosings') || t.caixaFisico.indisponivel ? SEM_DADO : formatCompactBRL(t.caixaFisico.contado)}
            tone={t.caixaFisico.indisponivel || t.caixaFisico.fechamentos === 0 ? 'default' : Math.abs(t.caixaFisico.quebra) < 0.005 ? 'emerald' : t.caixaFisico.quebra < 0 ? 'red' : 'amber'}
            compact
            // sub curto: no celular o card tem ~20 caracteres de largura
            sub={
              falta('cashClosings') ? SEM_DADO_SUB
                : t.caixaFisico.indisponivel
                ? 'indisponível agora — tente de novo'
                : t.caixaFisico.fechamentos === 0
                ? 'sem fechamento no período'
                : `quebra ${t.caixaFisico.quebra < 0 ? '−' : '+'}${formatCompactBRL(Math.abs(t.caixaFisico.quebra))} · ${t.caixaFisico.comQuebra}/${t.caixaFisico.fechamentos} caixas`
            }
          />
        </KpiRow>
      )}

      {/* linha secundária: métricas de venda. Média diária = por dia TRABALHADO (feriado não
          derruba a média, como no relatório antigo). */}
      {s && s.quantity > 0 && t && (
        <KpiRow cols={5}>
          <KpiCard periodo={per} label="Ticket médio" info="Valor médio por venda no período (vendido ÷ quantidade de vendas)." value={formatBRL(s.ticket)} compact />
          <KpiCard periodo={per} label="Canceladas" info="Vendas canceladas no período (quantidade e valor). Não entram no faturamento." value={v('sales', formatInt(t.canceladas.count))} tone={!falta('sales') && t.canceladas.count > 0 ? 'red' : 'default'} compact sub={sub('sales', t.canceladas.count > 0 ? formatBRL(t.canceladas.total) : 'nenhuma')} />
          <KpiCard periodo={per} label="Dias trabalhados" info="Dias do período em que houve pelo menos uma venda. Feriado ou dia fechado não conta." value={formatInt(t.diasTrabalhados)} compact />
          <KpiCard periodo={per} label="Média diária" info="Vendido no período dividido pelos dias trabalhados — mostra o ritmo real da loja sem o feriado derrubar a média." value={formatCompactBRL(t.mediaDiaria)} compact sub={formatBRL(t.mediaDiaria)} />
          <KpiCard periodo={per} label="Clientes únicos" info="Quantos clientes diferentes (identificados na venda) compraram no período. Venda sem cliente informado não conta." value={formatInt(s.uniqueCustomers)} compact />
        </KpiRow>
      )}

      {/* Financeiro com previsibilidade (Parte 3 do doc do dono) */}
      {falta('receivables') || falta('payables') ? <SemDadoBox titulo="Posição financeira" tabela="contas a receber/pagar" /> : <FinancialPosition from={from} to={to} />}

      {/* Inadimplência por tempo + quem deve há mais tempo (pedido do dono 26/08) */}
      {falta('receivables') ? <SemDadoBox titulo="Inadimplência por tempo" tabela="contas a receber" /> : <Inadimplencia />}

      <RevenueYoYChart />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PeakHoursChart />
        <WeekdayChart from={from} to={to} />
      </div>
      {falta('sales') ? <SemDadoBox titulo="Ranking de vendedores" tabela="vendas" /> : <SellerRanking from={from} to={to} />}

      {/* Entradas × Saídas do período (pedido do dono 26/08) */}
      {falta('payments') ? <SemDadoBox titulo="Entradas × Saídas do período" tabela="pagamentos" /> : <EntradasSaidasChart from={from} to={to} />}

      {/* v0.2.2: Formas de Pagamento e o comparativo NFC-e x NF-e x PV lado a lado (pedido do dono 30/12);
          no celular e em tela media ficam um embaixo do outro. */}
      <div className={`grid grid-cols-1 gap-6 ${t?.documentos && !falta('sales') ? 'lg:grid-cols-2' : ''}`}>
      {falta('payments') ? <SemDadoBox titulo="Formas de Pagamento" tabela="pagamentos" /> : (<>
      {/* Formas de pagamento: lista colorida por forma + pizza (agregado por forma canônica,
          cada barra com sua cor — pedido do dono 26/08). */}
      <section className="bg-white rounded-xl shadow-sm border p-5 min-w-0">
        <div className="flex items-baseline justify-between gap-2 flex-wrap"><h3 className="font-semibold text-slate-700">Formas de Pagamento</h3><PeriodoTag texto={per} /></div>
        {/* v0.2.3: so pagamentos de pre-venda (decisao do dono 30/12) */}
        <p className="text-xs text-slate-500 mb-4">Pagamentos das pré-vendas (PV). Não inclui NFC-e direta, NF-e nem recebimento de contas.</p>
        <QueryState query={payments} empty={payments.data && payments.data.data.byKind.length === 0 ? `Nenhum pagamento em ${mesLabel}.` : undefined}>
          {payments.data && payments.data.data.byKind.length > 0 && (
            <div className={`grid sm:grid-cols-2 gap-4 items-center ${t?.documentos ? 'lg:grid-cols-1 xl:grid-cols-2' : ''}`}>
              <div className="space-y-2">
                {payments.data.data.byKind.map((r) => {
                  const st = payStyle(r.kind);
                  return (
                    <div key={r.kind} className="flex items-center gap-2">
                      {/* bolinha da cor + nome = identidade textual, cor é reforço (dataviz) */}
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: st.color }} />
                      <span className="text-sm text-slate-600 flex-1 min-w-0 truncate">{st.label}</span>
                      <div className="w-16 sm:w-24 bg-slate-100 rounded-full h-2 shrink-0">
                        <div className="h-2 rounded-full" style={{ width: `${(r.pct * 100).toFixed(1)}%`, background: st.color }} />
                      </div>
                      <span className="text-sm font-medium text-slate-700 w-20 text-right shrink-0">{formatBRL(r.total)}</span>
                    </div>
                  );
                })}
                <div className="pt-2 border-t text-sm font-semibold text-slate-700 flex justify-between">
                  <span>Total</span><span>{formatBRL(payments.data.data.grandTotal)}</span>
                </div>
              </div>
              <PaymentMethodsChart rows={payments.data.data.byKind} />
            </div>
          )}
        </QueryState>
      </section>
      </>)}
      {t?.documentos && !falta('sales') && <DocumentosComparativo docs={t.documentos} periodo={per} />}
      </div>

      {falta('saleItems') ? <SemDadoBox titulo="Curva ABC — Top 20 Produtos" tabela="itens de venda" /> : (<>
      {/* Curva ABC */}
      <section className="bg-white rounded-xl shadow-sm border p-5">
        <div className="flex items-baseline justify-between gap-2 flex-wrap mb-4"><h3 className="font-semibold text-slate-700">Curva ABC — Top 20 Produtos</h3><PeriodoTag texto={per} /></div>
        <QueryState query={abc} empty={abc.data && abc.data.data.rows.length === 0 ? `Nenhuma venda em ${mesLabel}.` : undefined}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-500 border-b">
                  <th className="text-left pb-2 font-medium">Produto</th>
                  <th className="text-right pb-2 font-medium">Qtd</th>
                  <th className="text-right pb-2 font-medium">Valor</th>
                  <th className="text-right pb-2 font-medium">% Acum.</th>
                  <th className="text-center pb-2 font-medium">Classe</th>
                </tr>
              </thead>
              <tbody>
                {(abc.data?.data.rows ?? []).slice(0, 20).map((r, i) => (
                  <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-2 pr-4 text-slate-700 max-w-xs truncate">{r.description ?? r.productCode ?? '—'}</td>
                    <td className="py-2 text-right text-slate-600">{formatInt(r.quantity)}</td>
                    <td className="py-2 text-right font-medium text-slate-800">{formatBRL(r.value)}</td>
                    <td className="py-2 text-right text-slate-500">{(r.accPct * 100).toFixed(1)}%</td>
                    <td className="py-2 text-center">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${KLASS_COLOR[r.klass] ?? ''}`}>{r.klass}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </QueryState>
      </section>
      </>)}

      {/* v0.2.4: "Quem cobrar primeiro" passou para o FIM da tela (pedido do dono 31/12) */}
      {!falta('receivables') && !falta('payables') && <QuemCobrarPrimeiro from={from} to={to} />}
    </PageContainer>
  );
}
