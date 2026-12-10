import { Link } from "react-router-dom";
import { Crown, FileText, MessageCircleQuestion, PlayCircle, CalendarCheck, ClipboardCheck } from "lucide-react";
import { Cartao, Iniciais, cx } from "../ui";
import { numero } from "../../utils/formato";

// Ranking de uma mentoria: pódio dos três primeiros e lista com a
// composição dos pontos (aulas, participação, provas, dúvidas e resumos).

export const PARTES = [
  { chave: "aulas", rotulo: "Aulas assistidas", icone: PlayCircle, cor: "bg-marinho-700" },
  { chave: "participacao", rotulo: "Participação", icone: CalendarCheck, cor: "bg-sky-500" },
  { chave: "provas", rotulo: "Provas", icone: ClipboardCheck, cor: "bg-ouro-400" },
  { chave: "duvidas", rotulo: "Dúvidas", icone: MessageCircleQuestion, cor: "bg-emerald-500" },
  { chave: "resumos", rotulo: "Resumos", icone: FileText, cor: "bg-rose-400" },
];

const MEDALHAS = ["bg-ouro-400 text-marinho-950", "bg-slate-300 text-slate-800", "bg-amber-700/80 text-white"];

const Composicao = ({ partes, total, className }) => (
  <div className={cx("flex h-1.5 overflow-hidden rounded-full bg-slate-100", className)} aria-hidden>
    {PARTES.map((p) => (partes[p.chave] ? <div key={p.chave} className={p.cor} style={{ width: `${(partes[p.chave] / Math.max(total, 1)) * 100}%` }} /> : null))}
  </div>
);

export const Legenda = ({ pesos }) => (
  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.7188rem] text-slate-500">
    {PARTES.map((p) => (
      <span key={p.chave} className="inline-flex items-center gap-1.5">
        <span className={cx("size-2 rounded-full", p.cor)} aria-hidden />{p.rotulo}
      </span>
    ))}
    {pesos && <span className="text-slate-400">· {pesos.pontosPorMinutoAula} pt/min de aula, {pesos.pontosPorDiaAtivo} pt/dia ativo, {pesos.pontosPorAprovacao} pt/etapa aprovada, {pesos.pontosPorDuvida} pt/dúvida, {pesos.pontosPorResumo} pt/resumo</span>}
  </div>
);

const Podio = ({ itens, link }) => {
  const ordem = [itens[1], itens[0], itens[2]].filter(Boolean);
  const Tag = link ? Link : "div";
  return (
    <div className="flex items-end justify-center gap-2 sm:gap-4">
      {ordem.map((l) => {
        const lugar = l.posicao;
        const altura = lugar === 1 ? "h-24" : lugar === 2 ? "h-16" : "h-12";
        return (
          <Tag key={l.id ?? `${l.posicao}-${l.nome}`} {...(link ? { to: link(l) } : {})} className="flex w-28 flex-col items-center sm:w-36">
            {lugar === 1 && <Crown className="mb-0.5 size-5 fill-ouro-300 text-ouro-500" aria-hidden />}
            <Iniciais nome={l.nome} className={cx("text-[0.8125rem] ring-2", lugar === 1 ? "size-12 ring-ouro-300" : "size-10 ring-white", l.eu && "ring-marinho-500")} />
            <p className={cx("mt-1 w-full truncate text-center text-[0.75rem] font-medium", l.eu ? "text-marinho-700" : "text-marinho-900")}>{l.eu ? "Você" : l.nome}</p>
            <p className="text-[0.6875rem] tabular-nums text-slate-500">{numero(l.pontos)} pts</p>
            <div className={cx("mt-1 grid w-full place-items-center rounded-t-lg text-lg font-bold", altura, MEDALHAS[lugar - 1])}>{lugar}º</div>
          </Tag>
        );
      })}
    </div>
  );
};

export const Ranking = ({ itens, link, pesos, vazio }) => {
  if (!itens.length) return <Cartao className="p-6 text-center text-[0.8125rem] text-slate-500">{vazio || "Ninguém pontuou neste período ainda."}</Cartao>;
  const max = itens[0].pontos || 1;
  return (
    <div className="space-y-4">
      {itens.length >= 3 && itens[0].pontos > 0 && (
        <Cartao className="bg-gradient-to-b from-ouro-50/70 to-white px-4 pb-0 pt-5"><Podio itens={itens.slice(0, 3)} link={link} /></Cartao>
      )}
      <Cartao>
        <div className="border-b border-slate-100 px-4 py-2.5"><Legenda pesos={pesos} /></div>
        <ol className="divide-y divide-slate-100">
          {itens.map((l) => {
            const Tag = link ? Link : "div";
            return (
              <li key={l.id ?? `${l.posicao}-${l.nome}`} className={cx(l.eu && "bg-marinho-50/60")}>
                <Tag {...(link ? { to: link(l) } : {})} className={cx("flex items-center gap-3 px-4 py-2", link && "hover:bg-slate-50")}>
                  <span className={cx("grid size-7 shrink-0 place-items-center rounded-full text-[0.75rem] font-semibold tabular-nums", l.posicao <= 3 ? MEDALHAS[l.posicao - 1] : "bg-slate-100 text-slate-600")}>{l.posicao}</span>
                  <Iniciais nome={l.nome} />
                  <div className="min-w-0 flex-1">
                    <p className={cx("truncate text-[0.8125rem] font-medium", l.eu ? "text-marinho-700" : "text-marinho-900")}>{l.nome}{l.eu && " (você)"}</p>
                    <Composicao partes={l.partes} total={max} className="mt-1 max-w-md" />
                  </div>
                  <span className="text-[0.8125rem] font-semibold tabular-nums text-marinho-900">{numero(l.pontos)}<span className="ml-0.5 text-[0.6875rem] font-normal text-slate-400">pts</span></span>
                </Tag>
              </li>
            );
          })}
        </ol>
      </Cartao>
    </div>
  );
};
