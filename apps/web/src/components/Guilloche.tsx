// v0.2.0 (30/12/2026) — visual "cedula": guilhoche, a trama de linhas finas onduladas do papel-moeda.
// E a UNICA textura do painel. Tudo e calculado uma vez (strings de path fixas) e desenhado em
// SVG com currentColor — a cor vem do CSS de quem usa. Puramente decorativo: aria-hidden.

// Roseta: N curvas fechadas r(θ) = R·(1 + a·sen(k·θ + fase)), defasadas entre si.
function roseta(curvas: number, petalas: number, raio: number, amplitude: number): string[] {
  const out: string[] = [];
  for (let c = 0; c < curvas; c++) {
    const fase = (c / curvas) * Math.PI * 2;
    let d = '';
    for (let i = 0; i <= 240; i++) {
      const t = (i / 240) * Math.PI * 2;
      const r = raio * (1 + amplitude * Math.sin(petalas * t + fase));
      d += `${i === 0 ? 'M' : 'L'}${(100 + r * Math.cos(t)).toFixed(1)} ${(100 + r * Math.sin(t)).toFixed(1)}`;
    }
    out.push(`${d}Z`);
  }
  return out;
}

// Faixa: ondas senoidais defasadas ao longo de 400 de largura (cabecalho do menu, login).
function faixa(curvas: number, ciclos: number, altura: number): string[] {
  const out: string[] = [];
  for (let c = 0; c < curvas; c++) {
    const fase = (c / curvas) * Math.PI * 2;
    let d = '';
    for (let i = 0; i <= 200; i++) {
      const x = (i / 200) * 400;
      const y = altura / 2 + (altura / 2 - 2) * Math.sin((i / 200) * Math.PI * 2 * ciclos + fase);
      d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    out.push(d);
  }
  return out;
}

// calculado uma unica vez no carregamento do modulo
const ROSETA = [...roseta(12, 8, 62, 0.34), ...roseta(8, 5, 34, 0.42)];
const FAIXA = faixa(9, 3, 48);

export function Guilloche({ variante = 'roseta', className = '' }: { variante?: 'roseta' | 'faixa'; className?: string }): JSX.Element {
  const faixaV = variante === 'faixa';
  return (
    <svg
      aria-hidden
      viewBox={faixaV ? '0 0 400 48' : '0 0 200 200'}
      preserveAspectRatio={faixaV ? 'none' : 'xMidYMid meet'}
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={faixaV ? 0.7 : 0.45}
      vectorEffect="non-scaling-stroke"
    >
      {(faixaV ? FAIXA : ROSETA).map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

// Filtro de relevo (bisel) usado pelas barras e fatias dos graficos via CSS (styles.css:
// filter: url(#gm-relevo)). So iluminacao especular — sem feImage/feTile, que o Safari do
// iPhone trata mal. Renderizado uma vez no AppShell.
// [id, cor da tinta] — azul = total, verde = entrada, vermelho = saida, cinza = periodo anterior, laranja = ano atual na comparacao entre anos (v0.2.4)
const TINTAS: Array<[string, string]> = [['azul', '#3f7fe0'], ['azul-claro', '#6fa2ee'], ['verde', '#12a877'], ['vermelho', '#e25555'], ['cinza', '#8fa3a8'], ['laranja', '#f08a1c']];

export function RelevoDefs(): JSX.Element {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        {/* tintas dos graficos: cor cheia + hachura fina de gravura. O CSS troca o fill de fabrica
            por estas (styles.css). <pattern> funciona em todos os navegadores, inclusive Safari. */}
        {TINTAS.map(([id, cor]) => (
          <pattern key={id} id={`gm-tinta-${id}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
            <rect width="5" height="5" fill={cor} />
            <line x1="0" y1="0" x2="0" y2="5" stroke="#000" strokeOpacity="0.26" strokeWidth="1.6" />
          </pattern>
        ))}
        <filter id="gm-relevo" x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.2" result="b" />
          <feSpecularLighting in="b" surfaceScale="5" specularConstant="1" specularExponent="40" lightingColor="#ffffff" result="luz">
            <feDistantLight azimuth="235" elevation="52" />
          </feSpecularLighting>
          <feComposite in="luz" in2="SourceAlpha" operator="in" result="luzDentro" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="luzDentro" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}
