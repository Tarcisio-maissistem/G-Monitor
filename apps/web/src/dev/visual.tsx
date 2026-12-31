// Pagina de PROVA do visual (so desenvolvimento; nao entra no build — o Vite so empacota index.html).
// Todos os numeros e nomes abaixo sao FICTICIOS. A rede e simulada: nada sai para o servidor.
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/besley';
import '../styles.css';
import { AppShell } from '../components/AppShell';
import { useAuthStore } from '../stores/authStore';
import { PageHeader, PageContainer } from '../components/ui/PageHeader';
import { KpiCard, KpiRow } from '../components/ui/KpiCard';
import { DateRangeFilter } from '../components/ui/DateRangeFilter';
import { WeekdayChart } from '../components/dashboard/WeekdayChart';
import { SellerRanking } from '../components/dashboard/SellerRanking';
import { RevenueYoYChart } from '../components/dashboard/RevenueYoYChart';
import { QuemCobrarPrimeiro } from '../components/dashboard/FinancialPosition';
import { PaymentMethodsChart } from '../components/dashboard/PaymentMethodsChart';
import { DocumentosComparativo } from '../components/dashboard/DocumentosComparativo';
import { formatBRL } from '../lib/masks';

const tema = new URLSearchParams(location.search).get('tema') === 'claro' ? 'light' : 'dark';
document.documentElement.setAttribute('data-theme', tema);
try { localStorage.setItem('gm-theme', tema); } catch { /* sem storage */ } // os graficos leem o tema daqui

const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const medias = [9800, 21400, 23900, 25100, 27800, 38600, 44200];
const vendedores = [['Vendedor A', 412, 128450.3, 6], ['Vendedor B', 388, 117920.1, 4], ['Vendedor C', 301, 96310.55, 0], ['Vendedor D', 290, 81270.0, -13], ['Vendedor E', 214, 62480.9, -3], ['Vendedor F', 150, 40115.2, -10]] as const;
const totalV = vendedores.reduce((s, v) => s + v[2], 0);
const respostas: Record<string, unknown> = {
  'sales-by-weekday': { data: dias.map((label, dia) => ({ dia, label, diasObservados: 4, totalQtd: 300, totalRevenue: medias[dia]! * 4, mediaQtdPorDia: 75, mediaRevenuePorDia: medias[dia]! })) },
  'seller-ranking': { cobertura: 0.92, periodoAnterior: { from: '2026-10-02', to: '2026-10-31' }, data: vendedores.map(([seller, vendas, total, variacaoPct]) => ({ seller, vendas, total, ticket: total / vendas, pct: total / totalV, variacaoPct, totalAnterior: total / (1 + variacaoPct / 100) })) },
  // v0.2.4: comparacao entre anos (12 meses; ultimo sem base) e devedores — tudo ficticio
  'revenue-comparison': { data: { granularity: 'annual', buckets: ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'].map((label, i) => ({ label, previous: i === 11 ? 0 : 60000 + i * 4000, current: 52000 + ((i * 37) % 11) * 6000 })), totals: { current: 980000, previous: 910000, growthPct: 7.7 } } },
  'financial-position': { inadimplentes: [{ nome: 'Cliente Exemplo 1', titulos: 3, diasAtrasoMaior: 74, saldo: 4820.5 }, { nome: 'Cliente Exemplo 2', titulos: 1, diasAtrasoMaior: 31, saldo: 1290 }] },
  notifications: { list: [], unread: 0 },
  tenants: { tenants: [] },
  'tenant-access': { accesses: [] },
};
window.fetch = async (input) => {
  const url = String(input);
  const chave = Object.keys(respostas).find((k) => url.includes(k));
  return new Response(JSON.stringify(chave ? respostas[chave] : {}), { status: 200, headers: { 'content-type': 'application/json' } });
};
useAuthStore.setState({ user: { id: 'u', name: 'Loja Exemplo', email: 'dono@exemplo.com.br', role: 'owner', isSuperAdmin: true }, token: 't', activeTenantId: 't', activeTenantName: 'Loja Exemplo' });

const formas = [{ kind: 'cartao', total: 412300, pct: 0.46 }, { kind: 'pix', total: 268900, pct: 0.3 }, { kind: 'dinheiro', total: 125600, pct: 0.14 }, { kind: 'crediario', total: 89600, pct: 0.1 }];
const contas = [['05/11', 'Fornecedor de carnes', 'Boleto', 18450.0, 'Pago'], ['08/11', 'Energia elétrica', 'Débito', 3912.4, 'Pago'], ['12/11', 'Embalagens', 'Boleto', 2180.0, 'Vencido'], ['15/11', 'Aluguel', 'Transferência', 6500.0, 'A vencer']] as const;

function Prova(): JSX.Element {
  const [range, setRange] = useState({ from: '2026-11-01', to: '2026-11-30' });
  return (
    <AppShell>
      <PageContainer>
        <PageHeader title="Dashboard" subtitle="Novembro de 2026 — dados fictícios de demonstração" actions={<button className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg">Copiar resumo</button>} />
        <DateRangeFilter value={range} onChange={setRange} />
        <KpiRow cols={4}>
          <KpiCard periodo="01/11 a 30/11/2026" label="Vendido" value={formatBRL(1184159.19)} sub="8.736 vendas" highlight info="Total vendido no período." />
          <KpiCard label="Recebido em caixa" value={formatBRL(896400.0)} tone="emerald" sub="dinheiro, PIX e cartão" />
          <KpiCard label="Contas pagas" value={formatBRL(402118.75)} tone="red" sub="61 contas" />
          <KpiCard label="A receber vencido" value={formatBRL(38240.1)} tone="amber" sub="17 clientes" />
        </KpiRow>
        {/* v0.2.1: documentos por tipo + valores grandes de proposito (prova de que nada sai do cartao) */}
        <KpiRow cols={3}>
          <KpiCard label="NFC-e" value={formatBRL(282682.36)} sub="1.975 cupons" compact />
          <KpiCard label="NF-e" value={formatBRL(108469.47)} sub="34 notas · 31 cópias" compact />
          <KpiCard label="Pré-vendas (PV)" value={formatBRL(1075689.72)} sub="8.702 pré-vendas" compact />
        </KpiRow>
        <KpiRow cols={4}>
          <KpiCard label="Valor muito grande" value={formatBRL(12345678.9)} tone="emerald" />
          <KpiCard label="Outro grande" value={formatBRL(98765432.1)} tone="red" />
          <KpiCard label="Compacto grande" value={formatBRL(12345678.9)} compact />
          <KpiCard label="Negativo" value={formatBRL(-1234567.89)} tone="red" compact />
        </KpiRow>
        <KpiRow cols={5}>
          <KpiCard periodo="01/11 a 30/11/2026" label="Ticket médio" value={formatBRL(135.55)} compact />
          <KpiCard label="Canceladas" value="81" compact />
          <KpiCard label="Dias trabalhados" value="29" compact />
          <KpiCard label="Média diária" value={formatBRL(40833.07)} compact />
          <KpiCard label="Clientes únicos" value="1.204" compact />
        </KpiRow>
        <RevenueYoYChart />
        <div className="grid gap-4 lg:grid-cols-2">
          <WeekdayChart from={range.from} to={range.to} />
          <SellerRanking from={range.from} to={range.to} />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="bg-white rounded-xl shadow-sm border p-5">
            <h3 className="font-semibold text-slate-700 mb-2">Formas de Pagamento</h3>
            <PaymentMethodsChart rows={formas} />
          </section>
          <DocumentosComparativo docs={{ nfce: { count: 1975, total: 282682.36, copias: 0 }, nfe: { count: 34, total: 87512.48, copias: 29 }, pv: { count: 9131, total: 1443336.98, copias: 0 } }} />
          <section className="bg-white rounded-lg shadow overflow-hidden">
            <h3 className="font-semibold text-slate-700 px-4 pt-4 pb-2">Contas do período</h3>
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase"><tr><th className="text-left px-4 py-2">Venc.</th><th className="text-left px-4 py-2">Descrição</th><th className="text-right px-4 py-2">Valor</th><th className="text-right px-4 py-2">Situação</th></tr></thead>
              <tbody className="divide-y">
                {contas.map((c) => (
                  <tr key={c[1]} className="hover:bg-slate-50"><td className="px-4 py-2 text-slate-500">{c[0]}</td><td className="px-4 py-2 text-slate-700">{c[1]}</td><td className="px-4 py-2 text-right font-semibold text-slate-800">{formatBRL(c[3])}</td>
                    <td className="px-4 py-2 text-right"><span className={`text-xs px-2 py-0.5 rounded ${c[4] === 'Pago' ? 'bg-emerald-50 text-emerald-700' : c[4] === 'Vencido' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>{c[4]}</span></td></tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
        <QuemCobrarPrimeiro from={range.from} to={range.to} />
      </PageContainer>
    </AppShell>
  );
}
createRoot(document.getElementById('root')!).render(<QueryClientProvider client={new QueryClient()}><Prova /></QueryClientProvider>);
