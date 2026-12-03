import { describe, it, expect } from 'vitest';
import { operadorProvavel, mapaPdvCaixa, semTefDesde } from './quemLancou.js';

// Cobrou na maquininha e nao virou venda: quem estava no caixa naquela hora? (24/09)
const vendas = [
  { operador: 'JESSICA', vendedor: 'DIOGO', caixa: '001', hora: 10 },
  { operador: 'JESSICA', vendedor: 'DIOGO', caixa: '001', hora: 10 },
  { operador: 'CAMILA', vendedor: 'ANA', caixa: '002', hora: 10 },
  { operador: 'CAMILA', vendedor: 'ANA', caixa: '002', hora: 10 },
  { operador: 'CAMILA', vendedor: 'ANA', caixa: '002', hora: 10 },
  { operador: 'GILSA', vendedor: 'ANA', caixa: '001', hora: 15 },
];

describe('operadorProvavel', () => {
  it('usa o caixa do PDV do extrato quando o numero bate (PDV 1 = caixa 001)', () => {
    expect(operadorProvavel(vendas, '1', 10)).toMatchObject({ operador: 'JESSICA', caixa: '001', provavel: true });
  });
  it('sem caixa correspondente, pega o operador mais frequente na hora', () => {
    expect(operadorProvavel(vendas, '9', 10)).toMatchObject({ operador: 'CAMILA', caixa: null, provavel: true });
  });
  it('caixa aprendido vence o numero: PDV 1 do portal e o caixa 002 do GDOOR (J.Kastros 29/11)', () => {
    expect(operadorProvavel(vendas, '001', 10, '002')).toMatchObject({ operador: 'CAMILA', caixa: '002', provavel: true });
  });
  it('hora sem venda: nao chuta ninguem', () => {
    expect(operadorProvavel(vendas, '1', 22)).toBeNull();
  });
});

// PDV do portal x caixa do GDOOR nao batem pelo numero (J.Kastros: invertidos)
describe('mapaPdvCaixa', () => {
  it('aprende o caixa de cada PDV pelo voto das transacoes casadas', () => {
    const m = mapaPdvCaixa([
      { pdv: '001', caixa: '002' }, { pdv: '001', caixa: '002' }, { pdv: '001', caixa: '001' },
      { pdv: '002', caixa: '001' }, { pdv: '002', caixa: null },
    ]);
    expect(m.get('1')).toBe('002');
    expect(m.get('2')).toBe('001');
  });
  it('sem transacao casada, nao inventa mapa', () => {
    expect(mapaPdvCaixa([]).size).toBe(0);
  });
});

// Venda lancada como TEF com o TEF desligado no terminal (pinpad queimado, 18 a 26/11/2026)
describe('semTefDesde', () => {
  it('caixa parado ha dias: devolve o dia do ultimo TEF valido', () => {
    expect(semTefDesde(new Date('2026-11-17T22:29:51Z'), new Date('2026-11-19T13:23:01Z'))).toBe('2026-11-17');
  });
  it('noite normal (loja fechada ~12 h): nao acusa terminal sem TEF', () => {
    expect(semTefDesde(new Date('2026-11-16T22:35:00Z'), new Date('2026-11-17T10:12:00Z'))).toBeNull();
  });
  it('sem TEF anterior conhecido: nao afirma nada', () => {
    expect(semTefDesde(null, new Date('2026-11-19T13:23:01Z'))).toBeNull();
  });
});
