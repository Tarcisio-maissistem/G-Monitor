import { useState, type ReactNode } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useRoute } from '../lib/router';
import { TenantSelector } from './TenantSelector';
import { NotificationBell } from './NotificationBell';
import { ThemeToggle } from './ThemeToggle';
import { Guilloche, RelevoDefs } from './Guilloche';
// v0.2.0: icones desenhados (lucide) no lugar de emoji — um traco so, mesmo peso em todo o menu
import {
  LayoutDashboard, Wallet, ArrowLeftRight, ArrowDownToLine, ArrowUpFromLine, Banknote, BookOpenText,
  Calculator, Landmark, Users, BadgePercent, CalendarCheck, ChartColumn, Building2, Menu, Power, X,
  type LucideIcon,
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  superAdminOnly?: boolean;
}

export const NAV: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  // 25/09 (dono): Pagamentos virou aba do Financeiro; Produtos, Clientes, Sugestao Compras e
  // Alertas Estoque sairam do menu (sem cadastro de produto/custo sincronizado, as telas enganam).
  { label: 'Financeiro', path: '/financeiro', icon: Wallet },
  // Fluxo de Caixa logo apos Financeiro (D18). DRE saiu do menu em 30/12/2026 (pedido do dono).
  { label: 'Fluxo de Caixa', path: '/fluxo-caixa', icon: ArrowLeftRight },
  { label: 'A Receber', path: '/contas-receber', icon: ArrowDownToLine },
  { label: 'A Pagar', path: '/contas-pagar', icon: ArrowUpFromLine },
  { label: 'Caixa', path: '/movimento-caixa', icon: Banknote },
  { label: 'Caixa Detalhado', path: '/caixa-detalhado', icon: BookOpenText },
  { label: 'Conferência de Caixa', path: '/conferencia-caixa', icon: Calculator },
  { label: 'Conciliação', path: '/conciliacao', icon: Landmark },
  { label: 'Operadores', path: '/operadores', icon: Users },
  { label: 'Comissão', path: '/comissao', icon: BadgePercent },
  { label: 'Fechamento', path: '/fechamento', icon: CalendarCheck },
  { label: 'Relatórios', path: '/relatorios', icon: ChartColumn },
  { label: 'Empresas', path: '/empresas', icon: Building2, superAdminOnly: true },
];

function isActivePath(item: NavItem, path: string): boolean {
  if (item.path === '/') return path === '/' || path === '';
  return path.startsWith(item.path);
}

// Titulo da rota atual pra top bar do celular. Rota fora do NAV (ex: /empresas/:id/usuarios
// cai em "Empresas" pelo startsWith; rota desconhecida) mostra o nome do app.
export function routeTitle(path: string): string {
  return NAV.find((item) => isActivePath(item, path))?.label ?? 'G-Monitor';
}

// Camadas (z-index) — antes botao e overlay dividiam z-30 e o drawer ficava abaixo dos
// dropdowns. Agora: top bar 40 < overlay 45 < drawer 50 < dropdowns (z-50 dentro da top
// bar/drawer) < modais (FinanceCalendar 50, ConfirmDialog 90) < toast 100.
export function AppShell({ children }: { children: ReactNode }): JSX.Element {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { path, navigate } = useRoute();
  const [mobileOpen, setMobileOpen] = useState(false);

  function go(itemPath: string): void {
    navigate(itemPath);
    setMobileOpen(false);
  }

  return (
    <div className="gm-shell flex min-h-screen bg-slate-50">
      <RelevoDefs />
      {/* Top bar do celular/tablet (abaixo de lg): hamburguer + titulo da rota + empresa +
          sino. Antes so existia um hamburguer flutuante; titulo e seletor de empresa
          ficavam escondidos dentro do drawer. */}
      <header className="lg:hidden fixed top-0 inset-x-0 h-12 z-40 bg-slate-900 text-white flex items-center gap-1 px-2 shadow-md">
        <button
          onClick={() => setMobileOpen(true)}
          className="shrink-0 rounded-lg p-2 hover:bg-slate-800 leading-none"
          aria-label="Abrir menu"
        >
          <Menu size={20} aria-hidden />
        </button>
        <h1 className="flex-1 min-w-0 truncate text-sm font-semibold">{routeTitle(path)}</h1>
        <TenantSelector compact />
        <ThemeToggle className="text-base" />
        <NotificationBell align="right" />
        <button
          onClick={logout}
          aria-label="Sair"
          title="Sair"
          className="shrink-0 rounded-lg p-2 hover:bg-slate-800 leading-none"
        >
          <Power size={18} aria-hidden />
        </button>
      </header>

      {mobileOpen && <div className="lg:hidden fixed inset-0 bg-black/40 z-[45]" onClick={() => setMobileOpen(false)} />}

      {/* Sidebar fixa vira off-canvas abaixo de lg (celular E tablet ate 1024px; sidebar de
          224px fixa cabia mal em tablet, cortava coluna de valor nas tabelas — achado com
          screenshot real em 768px). */}
      <aside
        // lg:sticky + h-screen: no desktop a sidebar era `static` dentro de um flex, entao
        // ESTICAVA junto com a pagina (4000px numa tela de 800) e o rodape com "Sair" ficava
        // fora da tela — o dono nao achava o botao de deslogar. Agora ela acompanha a rolagem.
        className={`w-56 bg-slate-900 text-slate-100 flex flex-col fixed lg:sticky lg:top-0 lg:h-screen inset-y-0 left-0 z-50 transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="relative overflow-hidden px-5 py-4 border-b border-slate-700 flex items-center justify-between">
          {/* faixa de guilhoche atras da marca — assinatura do visual "cedula" */}
          <Guilloche variante="faixa" className="gm-guilloche absolute inset-0 w-full h-full" />
          <h1 className="relative text-lg font-bold gm-brand gm-titulo">G-Monitor</h1>
          <div className="relative flex items-center gap-1">
            {/* No celular o sino/tema ja estao na top bar — evita duplicar ao abrir o menu */}
            <div className="hidden lg:flex items-center">
              <ThemeToggle />
              <NotificationBell />
            </div>
            <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400 hover:text-white p-1 leading-none" aria-label="Fechar menu">
              <X size={20} aria-hidden />
            </button>
          </div>
        </div>
        {/* Idem: seletor de empresa completo so no desktop; no celular fica o compacto da top bar */}
        <div className="hidden lg:block">
          <TenantSelector />
        </div>
        <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto">
          {NAV.filter((item) => !item.superAdminOnly || user?.isSuperAdmin).map((item) => (
            <button
              key={item.path}
              onClick={() => go(item.path)}
              aria-current={isActivePath(item, path) ? 'page' : undefined}
              className={`gm-nav w-[calc(100%-1rem)] mx-2 flex items-center gap-2.5 rounded-lg text-left px-3 py-2 text-sm transition-colors ${
                isActivePath(item, path) ? 'gm-nav-ativo text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <item.icon size={17} strokeWidth={1.75} aria-hidden className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>
        {/* Rodape fixo da sidebar. O "Sair" era um <a> sublinhado de 23x16px na borda da tela:
            alvo pequeno demais pro dedo e invisivel no desktop. Agora e botao de largura cheia. */}
        <div className="shrink-0 px-4 py-3 border-t border-slate-700 text-xs">
          <div className="text-slate-200 font-medium truncate">{user?.name}</div>
          <div className="text-slate-400 truncate mb-2">{user?.email}</div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-red-600 text-slate-200 hover:text-white text-sm font-medium transition-colors"
          >
            <Power size={15} aria-hidden /> Sair
          </button>
        </div>
      </aside>

      {/* pt-12 = altura da top bar. min-w-0 impede o flex-1 de crescer alem da viewport;
          overflow-x-auto segue como rede de seguranca pras 5 tabelas admin sem wrapper
          proprio (onda 4) — a pagina inteira rola em vez de cortar conteudo. */}
      <main className="flex-1 min-w-0 overflow-x-auto pt-12 lg:pt-0">{children}</main>
    </div>
  );
}
