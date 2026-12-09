import type { CSSProperties, ReactNode } from "react";

/* Ilustraciones de las etapas de «Cómo trabajamos», una por etapa y sin textos.
   Las animaciones son CSS: arrancan cuando la etapa se activa (.pa.on en el escenario de escritorio,
   .step.on en móvil). Sin animación, cada SVG muestra su estado final. */

/* Retrasos escalados: la coreografía se despliega con calma mientras la etapa está en pantalla */
const t = (s: number) => ({ "--t": `${(s * 1.5).toFixed(2)}s` }) as CSSProperties;
const D = { pathLength: 1 } as const;

/** Diagnóstico: una lupa recorre el mapa del proceso actual y marca los cuellos de botella. */
function Assess() {
  const nodes: [number, number][] = [[60, 70], [170, 70], [280, 70], [280, 190], [170, 190], [60, 190]];
  return (
    <>
      <rect className="fl ln" x="20" y="24" width="360" height="252" rx="14" />
      {["M120 88H170", "M230 88H280", "M310 106V190", "M280 208H230", "M170 208H120"].map((d, i) => (
        <path key={d} {...D} className="dash d" style={t(0.15 + i * 0.12)} d={d} />
      ))}
      {nodes.map(([x, y], i) => (
        <g key={i} className="pop" style={t(i * 0.1)}>
          <rect className="fl2 ln" x={x} y={y} width="60" height="36" rx="8" />
          <rect className="mut" x={x + 12} y={y + 12} width={22 + ((i * 7) % 14)} height="5" rx="2.5" />
          <rect className="mut" x={x + 12} y={y + 21} width="18" height="4" rx="2" opacity=".6" />
        </g>
      ))}
      <rect className="pa-flag" style={t(1.4)} x="275" y="65" width="70" height="46" rx="11" />
      <rect className="pa-flag" style={t(2)} x="165" y="185" width="70" height="46" rx="11" />
      <circle className="acc pop" style={t(1.4)} cx="340" cy="66" r="7" />
      <circle className="acc pop" style={t(2)} cx="230" cy="186" r="7" />
      <g className="pa-lens">
        <circle className="soft" r="30" />
        <circle className="ln-acc" r="30" fill="none" />
        <path className="ln-acc" d="M21 21L40 40" strokeWidth="5" />
      </g>
    </>
  );
}

/** Propuesta: una hoja con el alcance acordado, punto por punto, y la firma al pie. */
function Propose() {
  const rows = [[100, 96], [132, 120], [164, 84], [196, 108]];
  return (
    <>
      <rect className="fl2 ln" x="128" y="30" width="180" height="248" rx="10" transform="rotate(5 218 154)" />
      <rect className="fl ln" x="110" y="24" width="180" height="252" rx="10" />
      <rect className="ink grow" style={t(0.1)} x="134" y="48" width="92" height="10" rx="5" />
      <rect className="mut grow" style={t(0.2)} x="134" y="66" width="128" height="6" rx="3" />
      {rows.map(([y, w], i) => (
        <g key={y}>
          <rect className="fl ln" x="134" y={y} width="16" height="16" rx="4" />
          <rect className="mut grow" style={t(0.3 + i * 0.1)} x="160" y={y + 5} width={w} height="6" rx="3" />
          <path {...D} className="ln-acc d" style={t(0.8 + i * 0.35)} d={`M137.5 ${y + 8.5}l3.5 3.5 6-7`} />
        </g>
      ))}
      <path className="ln" d="M134 254H266" />
      <path {...D} className="ln-acc d pa-slow" style={t(2.4)} d="M140 248c8-14 14-14 12 0s8-12 14-6 6 8 12 0 10-8 14-2 8 6 16-2 10-4 16 0" />
    </>
  );
}

/** Diseño: dos pantallas en boceto, el flujo que las une y el cursor que coloca cada bloque. */
function Design() {
  return (
    <>
      <rect className="fl ln" x="64" y="36" width="116" height="228" rx="18" />
      <rect className="mut" x="104" y="48" width="36" height="5" rx="2.5" />
      <rect className="soft" x="78" y="66" width="88" height="62" rx="8" />
      <rect className="mut grow" style={t(0.1)} x="78" y="142" width="74" height="7" rx="3.5" />
      <rect className="mut grow" style={t(0.2)} x="78" y="158" width="56" height="7" rx="3.5" opacity=".7" />
      <rect className="acc pop" style={t(0.3)} x="78" y="214" width="88" height="26" rx="8" />
      <rect className="fl ln" x="220" y="36" width="116" height="228" rx="18" />
      <rect className="mut" x="260" y="48" width="36" height="5" rx="2.5" />
      <path {...D} className="ln-acc d" style={t(0.5)} d="M242 66h72a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-72a8 8 0 0 1-8-8V74a8 8 0 0 1 8-8z" />
      <path {...D} className="ln-acc d" style={t(0.9)} d="M242 118h30a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8h-30a8 8 0 0 1-8-8v-30a8 8 0 0 1 8-8z" />
      <path {...D} className="ln-acc d" style={t(1.2)} d="M298 118h16a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8h-16a8 8 0 0 1-8-8v-30a8 8 0 0 1 8-8z" />
      <path {...D} className="dash d" style={t(1.5)} d="M234 190H322M234 206H300" />
      <path {...D} className="ln-acc d" style={t(0.6)} d="M166 227c30 0 22-143 54-143" />
      <path className="ln-acc pop" style={t(1.3)} d="M212 78l8 6-8 6" />
      <path className="cursor pa-cursor" d="M0 0v20l5.5-5.5 4 9 3.6-1.6-4-8.9H17z" />
    </>
  );
}

/** Desarrollo: el código se escribe línea a línea y cada prueba se marca al pasar. */
function Build() {
  const code: [number, number, string][] = [[0, 70, "acc"], [16, 104, "mut"], [16, 82, "ink"], [32, 120, "mut"], [32, 64, "acc"], [16, 96, "mut"], [0, 48, "ink"], [0, 88, "mut"]];
  return (
    <>
      <rect className="fl ln" x="36" y="36" width="252" height="228" rx="12" />
      <path className="ln" d="M36 62H288" />
      {[50, 62, 74].map((x) => <circle key={x} className="mut" cx={x} cy="49" r="4" />)}
      {code.map(([ind, w, c], i) => (
        <g key={i}>
          <rect className="mut" x="50" y={80 + i * 22} width="8" height="6" rx="2" opacity=".5" />
          <rect className={`${c} grow`} style={t(0.15 + i * 0.22)} x={72 + ind} y={80 + i * 22} width={w} height="6" rx="3" />
        </g>
      ))}
      <rect className="acc pa-caret" x="166" y="232" width="2.5" height="12" rx="1" />
      <rect className="fl ln" x="304" y="36" width="64" height="228" rx="12" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <circle className="soft pop" style={t(0.6 + i * 0.4)} cx="336" cy={84 + i * 38} r="12" />
          <path {...D} className="ln-acc d" style={t(0.75 + i * 0.4)} d={`M330 ${84 + i * 38}l4 4 8-8`} />
        </g>
      ))}
    </>
  );
}

/** Lanzamiento: la información migra al sistema nuevo, se enciende y el equipo queda listo. */
function Launch() {
  return (
    <>
      <path className="fl ln" d="M48 70v84c0 9 18 16 40 16s40-7 40-16V70" />
      <ellipse className="fl ln" cx="88" cy="70" rx="40" ry="16" />
      <path className="ln" d="M48 98c0 9 18 16 40 16s40-7 40-16M48 126c0 9 18 16 40 16s40-7 40-16" />
      <rect className="fl ln" x="244" y="46" width="124" height="112" rx="12" />
      <path className="ln" d="M244 70H368" />
      <rect className="mut grow" style={t(0.9)} x="258" y="84" width="76" height="7" rx="3.5" />
      <rect className="mut grow" style={t(1.3)} x="258" y="100" width="92" height="7" rx="3.5" />
      <rect className="mut grow" style={t(1.7)} x="258" y="116" width="60" height="7" rx="3.5" />
      <path className="dash" d="M140 112H232" />
      {[0, 0.8, 1.6].map((d) => <rect key={d} className="acc pa-pk" style={t(d)} x="138" y="106" width="12" height="12" rx="3" />)}
      <rect className="fl2 ln" x="56" y="208" width="96" height="44" rx="22" />
      <rect className="acc pa-on" style={t(1.8)} x="56" y="208" width="96" height="44" rx="22" />
      <circle className="fl ln pa-knob" style={t(1.8)} cx="78" cy="230" r="16" />
      <circle className="pa-ring" style={t(2.4)} cx="104" cy="230" r="30" />
      {[250, 296, 342].map((x, i) => (
        <g key={x}>
          <circle className="mut pa-lit" style={t(2.6 + i * 0.3)} cx={x} cy="214" r="12" />
          <path className="mut pa-lit" style={t(2.6 + i * 0.3)} d={`M${x - 20} 258c0-14 9-22 20-22s20 8 20 22z`} />
        </g>
      ))}
    </>
  );
}

/** Acompañamiento: el ciclo de medir y ajustar gira mientras la solución crece. */
function Grow() {
  return (
    <>
      <circle className="dash" cx="200" cy="150" r="108" fill="none" />
      <g className="pa-orbit">
        <path className="ln-acc" d="M200 42a108 108 0 0 1 93.5 54" strokeWidth="3" />
        <path className="ln-acc" d="M282 96l12 1 4-12" strokeWidth="3" />
      </g>
      {([[200, 42], [293.5, 204], [106.5, 204]] as const).map(([x, y], i) => (
        <circle key={i} className="fl ln pop" style={t(0.2 + i * 0.2)} cx={x} cy={y} r="17" />
      ))}
      <path className="ln-ink" d="M191 46a9 9 0 0 1 18 0M200 46l5-5" />
      <path className="ln-ink" d="M285 204h17M290 199v10M297 199v10" />
      <path className="ln-ink" d="M106.5 212v-16M99.5 203l7-7 7 7" />
      <path className="ln" d="M160 222H240" />
      <path {...D} className="ln-acc d pa-slow" style={t(0.6)} d="M200 222V128" strokeWidth="3" />
      <path className="soft ln-acc pa-leaf" style={t(1.4)} d="M200 186c-6-18-24-24-40-20 4 16 22 26 40 20z" />
      <path className="soft ln-acc pa-leaf" style={t(1.8)} d="M200 160c6-18 24-24 40-20-4 16-22 26-40 20z" />
      <path className="soft ln-acc pa-leaf" style={t(2.2)} d="M200 130c-10-14-8-30 0-38 8 8 10 24 0 38z" />
    </>
  );
}

const ARTS = [Assess, Propose, Design, Build, Launch, Grow];

export function ProcessArt({ k, className = "", children }: { k: number; className?: string; children?: ReactNode }) {
  const Art = ARTS[k % ARTS.length];
  return (
    <svg className={`ill pa pa-${k} ${className}`} viewBox="0 0 400 300" aria-hidden="true" focusable="false">
      <Art />
      {children}
    </svg>
  );
}

export const PROCESS_ART_COUNT = ARTS.length;
