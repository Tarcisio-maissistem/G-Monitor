import { describe, it, expect } from 'vitest';
import { periodoAnterior } from './periodoAnterior.js';

// mesmas datas que defaultPeriod() monta a partir de ?from=&to=
const ini = (d: string) => new Date(d + 'T00:00:00Z');
const fim = (d: string) => new Date(d + 'T23:59:59Z');
const dia = (d: Date) => d.toISOString().slice(0, 10);

describe('periodoAnterior', () => {
  it('novembro (30 dias) compara com os 30 dias anteriores, nao com outubro inteiro (31)', () => {
    const p = periodoAnterior(ini('2026-11-01'), fim('2026-11-30'));
    expect(p.days).toBe(30);
    expect([dia(p.prevFrom), dia(p.prevTo)]).toEqual(['2026-10-02', '2026-10-31']);
  });
  it('1 dia compara com 1 dia (antes comparava com 2)', () => {
    const p = periodoAnterior(ini('2026-12-30'), fim('2026-12-30'));
    expect(p.days).toBe(1);
    expect([dia(p.prevFrom), dia(p.prevTo)]).toEqual(['2026-12-29', '2026-12-29']);
  });
  it('7 dias compara com 7 dias', () => {
    const p = periodoAnterior(ini('2026-12-24'), fim('2026-12-30'));
    expect(p.days).toBe(7);
    expect([dia(p.prevFrom), dia(p.prevTo)]).toEqual(['2026-12-17', '2026-12-23']);
  });
  it('sem "to" (agora, meio do dia): conta o dia de hoje como dia do periodo', () => {
    const p = periodoAnterior(ini('2026-12-01'), new Date('2026-12-30T15:00:00Z'));
    expect(p.days).toBe(30);
    expect([dia(p.prevFrom), dia(p.prevTo)]).toEqual(['2026-11-01', '2026-11-30']);
  });
  it('periodo anterior comeca a meia-noite e cola no atual sem buraco nem sobreposicao', () => {
    const p = periodoAnterior(ini('2026-11-01'), fim('2026-11-30'));
    expect(p.prevFrom.toISOString()).toBe('2026-10-02T00:00:00.000Z');
    expect(p.prevTo.toISOString()).toBe('2026-10-31T23:59:59.999Z');
  });
});
