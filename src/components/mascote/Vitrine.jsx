import {
  Award, CalendarCheck, CirclePlay, Flag, Flame, GraduationCap, Medal, MessageCircleQuestion, NotebookPen, Star, Target, Trophy, Zap,
} from "lucide-react";
import { cx } from "../ui";

// Ícones, cores e nomes das medalhas e troféus (o catálogo vem do servidor).
export const ICONE_CONQUISTA = {
  award: Award, flame: Flame, target: Target, star: Star, trophy: Trophy, calendar: CalendarCheck, play: CirclePlay,
  zap: Zap, flag: Flag, graduation: GraduationCap, message: MessageCircleQuestion, notebook: NotebookPen,
};

export const NIVEL = {
  bronze: { rotulo: "Bronze", fundo: "bg-gradient-to-br from-orange-200 to-orange-400", texto: "text-orange-950", anel: "ring-orange-300" },
  prata: { rotulo: "Prata", fundo: "bg-gradient-to-br from-slate-100 to-slate-300", texto: "text-slate-700", anel: "ring-slate-300" },
  ouro: { rotulo: "Ouro", fundo: "bg-gradient-to-br from-ouro-200 to-ouro-400", texto: "text-marinho-950", anel: "ring-ouro-300" },
};

export const SeloConquista = ({ conquista, tamanho = "md", apagado, className }) => {
  const Icone = ICONE_CONQUISTA[conquista.icone] || (conquista.tipo === "trofeu" ? Trophy : Medal);
  const n = NIVEL[conquista.nivel] || NIVEL.bronze;
  const dim = { sm: "size-6", md: "size-9", lg: "size-12" }[tamanho];
  const icone = { sm: "size-3", md: "size-4", lg: "size-6" }[tamanho];
  return (
    <span className={cx("grid shrink-0 place-items-center ring-2", conquista.tipo === "trofeu" ? "rounded-lg" : "rounded-full", dim,
      apagado ? "bg-slate-200/70 text-slate-400 ring-slate-200" : cx(n.fundo, n.texto, n.anel), className)} title={`${conquista.titulo}${conquista.contexto ? ` · ${conquista.contexto}` : ""}`}>
      <Icone className={icone} aria-hidden />
    </span>
  );
};

// Estante com os troféus de destaque e a contagem de medalhas, ao lado do Aprovinho.
const Vitrine = ({ vitrine, vertical, semContagem, className }) => {
  if (!vitrine || (!vitrine.destaques?.length && !vitrine.trofeus && !vitrine.medalhas)) return null;
  return (
    <div className={cx("flex items-center gap-1.5", vertical && "flex-col", className)} aria-label={`${vitrine.trofeus} troféus e ${vitrine.medalhas} medalhas`}>
      {vitrine.destaques.map((t) => <SeloConquista key={t.id} conquista={t} tamanho="sm" />)}
      {!semContagem && <span className="whitespace-nowrap rounded-full bg-white/90 px-1.5 py-0.5 text-[0.6562rem] font-semibold tabular-nums text-marinho-800 shadow-sm ring-1 ring-slate-200">
        <Trophy className="mr-0.5 inline size-3 -translate-y-px text-ouro-500" aria-hidden />{vitrine.trofeus}
        <Medal className="ml-1.5 mr-0.5 inline size-3 -translate-y-px text-ouro-500" aria-hidden />{vitrine.medalhas}
      </span>}
    </div>
  );
};

export default Vitrine;
