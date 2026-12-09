import { useState } from "react";
import { cx } from "./index";

// Gráficos mínimos em SVG/CSS: sem biblioteca, renderizam em microssegundos.

export const Sparkline = ({ valores, largura = 96, altura = 24, cor = "#d6a640", className }) => {
  if (!valores?.length) return null;
  const max = Math.max(1, ...valores);
  const passo = largura / Math.max(1, valores.length - 1);
  const pts = valores.map((v, i) => `${(i * passo).toFixed(1)},${(altura - 2 - (v / max) * (altura - 4)).toFixed(1)}`);
  return (
    <svg width={largura} height={altura} viewBox={`0 0 ${largura} ${altura}`} className={className} aria-hidden>
      <polyline points={`0,${altura} ${pts.join(" ")} ${largura},${altura}`} fill={cor} fillOpacity="0.12" stroke="none" />
      <polyline points={pts.join(" ")} fill="none" stroke={cor} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

// Barras diárias com valor sobreposto (ex.: provas entregues e aprovadas).
export const BarrasDiarias = ({ serie, altura = 120, rotulo }) => {
  const [foco, setFoco] = useState(null);
  const max = Math.max(1, ...serie.map((d) => d.total));
  const atual = foco !== null ? serie[foco] : null;
  return (
    <div>
      <div className="mb-2 flex h-4 items-baseline justify-between text-[0.6875rem] text-slate-500">
        <span>{atual ? `${atual.dia.slice(8, 10)}/${atual.dia.slice(5, 7)}` : rotulo}</span>
        {atual && <span><strong className="text-marinho-900">{atual.total}</strong> provas · <strong className="text-emerald-600">{atual.destaque}</strong> aprovadas · {atual.extra} alunos</span>}
      </div>
      <div className="flex items-end gap-[0.1875rem]" style={{ height: altura }} role="img" aria-label={rotulo} onMouseLeave={() => setFoco(null)}>
        {serie.map((d, i) => (
          <div key={d.dia} className="relative flex h-full flex-1 items-end" onMouseEnter={() => setFoco(i)}>
            <div className={cx("w-full rounded-sm transition-colors", foco === i ? "bg-marinho-700" : "bg-marinho-200")} style={{ height: `${Math.max(2, (d.total / max) * 100)}%` }} />
            <div className="absolute bottom-0 w-full rounded-sm bg-emerald-500/80" style={{ height: `${(d.destaque / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[0.625rem] text-slate-400">
        <span>{serie[0]?.dia.slice(8, 10)}/{serie[0]?.dia.slice(5, 7)}</span>
        <span>hoje</span>
      </div>
    </div>
  );
};

const NIVEL_COR = ["bg-slate-100", "bg-ouro-100", "bg-ouro-200", "bg-ouro-300", "bg-ouro-500"];
const nivel = (xp, max) => (xp <= 0 ? 0 : Math.min(4, Math.ceil((xp / max) * 4)));

// Mapa de calor de estudo (colunas = semanas, linhas = dias da semana).
export const MapaCalor = ({ calendario }) => {
  if (!calendario?.length) return null;
  const max = Math.max(1, ...calendario.map((d) => d.xp));
  const primeiro = new Date(`${calendario[0].dia}T12:00:00`).getDay();
  const celulas = [...Array(primeiro).fill(null), ...calendario];
  const semanas = [];
  for (let i = 0; i < celulas.length; i += 7) semanas.push(celulas.slice(i, i + 7));
  return (
    <div className="flex gap-[0.1875rem]" role="img" aria-label={`Estudou em ${calendario.filter((d) => d.xp > 0).length} dos últimos ${calendario.length} dias`}>
      {semanas.map((s, i) => (
        <div key={i} className="flex flex-col gap-[0.1875rem]">
          {s.map((d, j) => d ? (
            <div key={d.dia} title={`${d.dia.split("-").reverse().join("/")}: ${d.xp} XP`} className={cx("size-[0.6875rem] rounded-[0.125rem]", NIVEL_COR[nivel(d.xp, max)])} />
          ) : <div key={`v${j}`} className="size-[0.6875rem]" />)}
        </div>
      ))}
    </div>
  );
};
