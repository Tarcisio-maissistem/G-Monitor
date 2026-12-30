import { Check, Lock, TriangleAlert } from 'lucide-react'; // v0.2.0: icones desenhados no lugar de emoji
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { formatBRL, formatCompactBRL, formatInt, formatBrDate } from '../../lib/masks';
import type { DateRange } from '../../lib/period';
import type { ExtratoResponse, IntegracoesResponse } from '../../lib/reports';
import { KpiRow, KpiCard, Badge } from '../ui';
import { CustoPorBandeiraCard } from './TaxasContrato';
import { useToast } from '../Toast';
import { Spinner } from '../Spinner';

// Quebra o período em blocos de 7 dias. O portal serializa a sessão (PHP), então um mês
// inteiro passa de 60s e o gateway corta em 504 — visto em produção 27/08. Uma semana por
// requisição fica em ~25s, e o usuário ainda vê o progresso.
function blocosDe7Dias(from: string, to: string): Array<{ from: string; to: string }> {
  const out: Array<{ from: string; to: string }> = [];
  const fim = new Date(`${to}T00:00:00Z`);
  let ini = new Date(`${from}T00:00:00Z`);
  while (ini <= fim) {
    const f = new Date(ini); f.setUTCDate(f.getUTCDate() + 6);
    const ate = f > fim ? fim : f;
    out.push({ from: ini.toISOString().slice(0, 10), to: ate.toISOString().slice(0, 10) });
    ini = new Date(ate); ini.setUTCDate(ini.getUTCDate() + 1);
  }
  return out;
}

// Junta os blocos num resultado só: somas viram soma, listas viram concatenação.
function juntar(partes: ExtratoResponse[]): ExtratoResponse {
  const base = partes[0]!;
  const soma = (f: (t: ExtratoResponse['totais']) => number): number => partes.reduce((a, p) => a + f(p.totais), 0);
  return {
    ...base,
    periodo: { from: base.periodo.from, to: partes[partes.length - 1]!.periodo.to },
    extrato: {
      linhas: partes.reduce((a, p) => a + p.extrato.linhas, 0),
      autorizadas: partes.reduce((a, p) => a + p.extrato.autorizadas, 0),
      paginas: partes.reduce((a, p) => a + p.extrato.paginas, 0),
      diasDoArquivo: partes.reduce((a, p) => a + (p.extrato.diasDoArquivo ?? 0), 0),
      diasDoPortal: partes.reduce((a, p) => a + (p.extrato.diasDoPortal ?? 0), 0),
    },
    porDia: partes.flatMap((p) => p.porDia),
    diasIgnorados: partes.flatMap((p) => p.diasIgnorados),
    problemas: partes.flatMap((p) => p.problemas),
    estornosSistema: {
      qtd: partes.reduce((a, p) => a + (p.estornosSistema?.qtd ?? 0), 0),
      valor: partes.reduce((a, p) => a + (p.estornosSistema?.valor ?? 0), 0),
      itens: partes.flatMap((p) => p.estornosSistema?.itens ?? []),
    },
    totais: {
      extratoQtd: soma((t) => t.extratoQtd), extratoValor: soma((t) => t.extratoValor),
      sistemaQtd: soma((t) => t.sistemaQtd), sistemaValor: soma((t) => t.sistemaValor),
      conciliados: soma((t) => t.conciliados), soNoExtrato: soma((t) => t.soNoExtrato),
      soNoSistema: soma((t) => t.soNoSistema),
      valorSoNoExtrato: soma((t) => t.valorSoNoExtrato), valorSoNoSistema: soma((t) => t.valorSoNoSistema),
    },
  };
}

// Conciliação contra o extrato do portal da maquininha (Fase 3). A busca é SOB DEMANDA
// (botão), não automática: é raspagem autenticada no portal do fornecedor e uma coleta
// agendada quebraria calada. Ver openspec D25.
export function ExtratoConciliacao({ range }: { range: DateRange }): JSX.Element {
  const qc = useQueryClient();
  const toast = useToast();
  const [buscando, setBuscando] = useState(false);
  const [progresso, setProgresso] = useState('');
  const [res, setRes] = useState<ExtratoResponse | null>(null);

  const integ = useQuery({ queryKey: ['integracoes'], queryFn: () => api<IntegracoesResponse>('/api/tenant/integracoes') });
  const cfg = integ.data?.getcard;

  const buscar = async (): Promise<void> => {
    setBuscando(true); setRes(null);
    const blocos = blocosDe7Dias(range.from, range.to);
    const partes: ExtratoResponse[] = [];
    try {
      for (let i = 0; i < blocos.length; i++) {
        setProgresso(blocos.length > 1 ? `semana ${i + 1} de ${blocos.length}` : '');
        const b = blocos[i]!;
        partes.push(await api<ExtratoResponse>(`/api/reports/conciliacao/extrato?from=${b.from}&to=${b.to}`));
        setRes(juntar(partes)); // mostra o parcial enquanto as outras semanas chegam
      }
    } catch (e) {
      toast.push({ type: 'error', message: partes.length ? `Parei na ${progresso}: ${(e as Error).message}` : (e as Error).message });
    } finally { setBuscando(false); setProgresso(''); }
  };

  return (
    <section className="bg-white rounded-xl shadow-sm border p-5">
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div>
          <h3 className="font-semibold text-slate-700">Extrato da maquininha</h3>
          <p className="text-xs text-slate-500">
            Compara, transação a transação, o que a adquirente registrou com o que entrou no sistema.
          </p>
        </div>
        <button
          onClick={() => void buscar()}
          disabled={buscando || !cfg?.temSenha}
          title={cfg?.temSenha ? '' : 'Cadastre a credencial do portal primeiro'}
          className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded disabled:opacity-50 inline-flex items-center gap-2 shrink-0"
        >
          {buscando && <Spinner className="h-3.5 w-3.5" />}
          {buscando ? (progresso ? `Buscando... ${progresso}` : 'Buscando no portal...') : 'Buscar extrato'}
        </button>
      </div>

      <CredencialGetcard atual={cfg} onSaved={() => void qc.invalidateQueries({ queryKey: ['integracoes'] })} />

      {res && (
        <div className="mt-5 space-y-4">
          <KpiRow cols={3}>
            <KpiCard label="Conciliado" info="Transações que aparecem nos dois lados, com o mesmo valor no mesmo dia." value={formatInt(res.totais.conciliados)} tone="emerald" compact sub={`de ${formatInt(res.totais.extratoQtd)} no extrato`} />
            <KpiCard label="Cobrou, não virou venda" info="Passou na maquininha e foi aprovado, mas não existe venda correspondente no sistema. É o dinheiro que some." value={formatCompactBRL(res.totais.valorSoNoExtrato)} tone={res.totais.soNoExtrato > 0 ? 'red' : 'emerald'} compact sub={`${formatInt(res.totais.soNoExtrato)} transações`} />
            <KpiCard label="Só no sistema" info="Registrado como cartão no sistema, mas sem transação correspondente no extrato — pode ser outra maquininha ou erro de lançamento." value={formatCompactBRL(res.totais.valorSoNoSistema)} tone={res.totais.soNoSistema > 0 ? 'amber' : 'emerald'} compact sub={`${formatInt(res.totais.soNoSistema)} lançamentos`} />
          </KpiRow>

          {res.diasIgnorados.length > 0 && (
            <div className="bg-slate-50 border text-slate-600 px-4 py-2.5 rounded-lg text-xs">
              {res.diasIgnorados.length} dia(s) fora da comparação porque o sistema ainda não terminou de
              receber os dados: {res.diasIgnorados.map((d) => formatBrDate(d)).join(', ')}.
              {res.fronteiraSync ? ` O sistema tem dados até ${formatBrDate(res.fronteiraSync)}.` : ''}
              {' '}Sem isso, esses dias apareceriam como cobrança perdida.
            </div>
          )}

          {/* custo EXATO: o extrato traz a bandeira, entao nao ha estimativa aqui */}
          {res.custo && (res.custo.porBandeira.length > 0) && (
            res.regrasCadastradas === 0
              ? <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2.5 rounded-lg text-sm">
                  Nenhuma taxa cadastrada — cadastre a tabela do seu contrato abaixo para ver quanto sobra líquido.
                </div>
              : <CustoPorBandeiraCard custo={res.custo} />
          )}

          {res.problemas.length === 0 ? (
            <p className="text-sm text-emerald-700"><Check size={14} className="inline -mt-0.5 shrink-0" aria-hidden /> Tudo casado no período — nenhuma transação sobrando de nenhum lado.</p>
          ) : (
            <div>
              <div className="text-xs font-medium text-slate-600 mb-2">O que não bateu</div>
              <div className="divide-y">
                {res.problemas.map((p, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <div className="text-sm text-slate-800">
                        {p.estado === 'so_no_extrato' ? 'Cobrou e não virou venda' : 'Só no sistema'}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {formatBrDate(p.data)}
                        {p.extrato ? ` · ${p.extrato.hora} · PDV ${p.extrato.pdv} · ${p.extrato.adquirente} · NSU ${p.extrato.nsu} · aut ${p.extrato.autorizacao}` : ''}
                        {/* pagamento do sistema so tem DATA; o "03:00" era meia-noite no fuso, nao horario real */}
                        {p.sistema ? ` · ${p.sistema.forma}` : ''}
                      </div>
                      {/* quem lancou (24/09): certo quando a venda existe; "provável" quando so a maquininha tem */}
                      {p.quem?.operador ? (
                        <div className="text-[11px] text-slate-700">
                          {p.quem.provavel ? 'Provável: ' : 'Lançado por '}<span className="font-semibold">{p.quem.operador}</span>
                          {p.quem.vendedor ? ` · vendedor ${p.quem.vendedor}` : ''}
                          {p.quem.caixa ? ` · caixa ${p.quem.caixa}` : ''}
                          {p.quem.venda ? ` · venda ${p.quem.venda}` : ''}
                          {p.quem.hora != null ? ` · ${p.quem.hora}h` : ''}
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-400">Operador não identificado</div>
                      )}
                      {/* 02/12: venda lancada como TEF num caixa que estava sem passar TEF (pinpad parado) */}
                      {p.quem?.semTefDesde ? (
                        <div className="text-[11px] text-amber-700">
                          Terminal sem TEF: este caixa não passava TEF desde {formatBrDate(p.quem.semTefDesde)} — venda lançada como TEF, provavelmente recebida na maquininha.
                        </div>
                      ) : null}
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`text-sm font-semibold ${p.estado === 'so_no_extrato' ? 'text-red-700' : 'text-amber-700'}`}>{formatBRL(p.valor)}</div>
                      <Badge tone={p.estado === 'so_no_extrato' ? 'red' : 'amber'}>{p.estado === 'so_no_extrato' ? 'no extrato' : 'no sistema'}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(res.estornosSistema?.qtd ?? 0) > 0 && (
            <p className="text-[11px] text-slate-500">
              ↩ {res.estornosSistema!.qtd} estorno(s) de TEF no GDOOR ({formatBRL(res.estornosSistema!.valor)}) ficaram fora da comparação:
              {' '}{res.estornosSistema!.itens.slice(0, 5).map((e) => `${formatBrDate(e.data)} ${formatBRL(e.valor)} ${e.forma}`).join(' · ')}.
              O portal só lista cobranças autorizadas, então devolução nunca tem par lá.
            </p>
          )}

          <p className="text-[11px] text-slate-400">
            Extrato: {formatInt(res.extrato.autorizadas)} transações autorizadas ({formatInt(res.extrato.linhas)} lidas, {res.extrato.paginas} páginas) ·
            {' '}Sistema: {formatInt(res.totais.sistemaQtd)} pagamentos de cartão.
            {/* dia fechado vem do arquivo (baixado uma vez so); so o que falta vai ao portal */}
            {res.extrato.diasDoArquivo != null && ` Dias: ${res.extrato.diasDoArquivo} do arquivo, ${res.extrato.diasDoPortal ?? 0} buscados agora no portal.`}
          </p>
        </div>
      )}
    </section>
  );
}

// Usuário/senha do portal. A senha SÓ vai daqui pra lá — a API nunca devolve, nem mascarada.
function CredencialGetcard({ atual, onSaved }: { atual: { user: string | null; temSenha: boolean } | undefined; onSaved(): void }): JSX.Element {
  const [aberto, setAberto] = useState(false);
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [salvando, setSalvando] = useState(false);
  const toast = useToast();

  const salvar = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setSalvando(true);
    try {
      await api('/api/tenant/integracoes/getcard', { method: 'PUT', body: JSON.stringify({ user, ...(pass ? { password: pass } : {}) }) });
      toast.push({ type: 'success', message: 'Credencial salva (senha guardada cifrada).' });
      setPass(''); setAberto(false); onSaved();
    } catch (err) {
      toast.push({ type: 'error', message: (err as Error).message });
    } finally { setSalvando(false); }
  };

  if (!aberto) {
    return (
      <div className="flex items-center gap-2 text-xs text-slate-500">
        {atual?.temSenha
          ? <><Lock size={12} className="inline -mt-0.5 shrink-0" aria-hidden /> Portal conectado como <span className="font-medium text-slate-700">{atual.user}</span> · senha guardada cifrada</>
          : <><TriangleAlert size={12} className="inline -mt-0.5 shrink-0" aria-hidden /> Portal ainda não conectado</>}
        <button onClick={() => { setUser(atual?.user ?? ''); setAberto(true); }} className="text-blue-600 hover:underline">
          {atual?.temSenha ? 'trocar' : 'conectar'}
        </button>
      </div>
    );
  }
  return (
    <form onSubmit={salvar} className="bg-slate-50 border rounded-lg p-3 space-y-2">
      <div className="grid sm:grid-cols-2 gap-2">
        <label className="block">
          <span className="block text-[11px] uppercase text-slate-500 mb-1">Usuário do portal</span>
          <input value={user} onChange={(e) => setUser(e.target.value)} required className="w-full border rounded px-2 py-1.5 text-sm" placeholder="CNPJ só números" />
        </label>
        <label className="block">
          <span className="block text-[11px] uppercase text-slate-500 mb-1">Senha {atual?.temSenha && '(em branco = mantém)'}</span>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} className="w-full border rounded px-2 py-1.5 text-sm" placeholder="••••••••" />
        </label>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={() => setAberto(false)} className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded">Cancelar</button>
        <button type="submit" disabled={salvando} className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded disabled:opacity-50 inline-flex items-center gap-1.5">
          {salvando && <Spinner className="h-3 w-3" />}Salvar
        </button>
      </div>
    </form>
  );
}
