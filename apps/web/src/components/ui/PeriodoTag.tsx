import { CalendarDays } from 'lucide-react';

// v0.2.4 (pedido do dono 31/12): etiqueta com o periodo analisado, usada nos cartoes de
// grafico e de lista (os cartoes de numero usam a prop `periodo` do KpiCard).
export function PeriodoTag({ texto, className = '' }: { texto: string; className?: string }): JSX.Element {
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] text-slate-400 whitespace-nowrap ${className}`}>
      <CalendarDays size={11} aria-hidden />{texto}
    </span>
  );
}
