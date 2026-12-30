import { describe, it, expect } from 'vitest';
import { agoraBR } from './horaBrasil.js';

describe('agoraBR', () => {
  it('22:00 de Brasilia (01:00 UTC do dia seguinte) ainda e o mesmo dia', () => {
    const d = agoraBR(new Date('2026-12-31T01:00:00Z')); // 30/12 22:00 em Brasilia
    expect(d.toISOString().slice(0, 16)).toBe('2026-12-30T22:00');
  });
  it('ultimo dia do mes a noite nao pula para o mes seguinte', () => {
    const d = agoraBR(new Date('2027-01-01T02:30:00Z')); // 31/12 23:30 em Brasilia
    expect([d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]).toEqual([2026, 12, 31]);
  });
  it('de dia nao muda a data', () => {
    const d = agoraBR(new Date('2026-12-30T15:00:00Z')); // 12:00 em Brasilia
    expect(d.toISOString().slice(0, 16)).toBe('2026-12-30T12:00');
  });
  it('meia-noite de hoje casa com a data de venda gravada (03:00 UTC do dia)', () => {
    const hoje = agoraBR(new Date('2026-12-31T01:00:00Z')); hoje.setUTCHours(0, 0, 0, 0);
    const vendaDeHoje = new Date('2026-12-30T03:00:00Z');
    expect(vendaDeHoje >= hoje).toBe(true);
  });
});
