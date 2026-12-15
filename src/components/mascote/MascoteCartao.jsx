import { Link } from "react-router-dom";
import { ArrowRight, Check, AlertCircle } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { Cartao, cx } from "../ui";
import { Aprovinho, HUMOR_ROTULO } from "./Aprovinho";
import { BarraEnergia } from "./MascoteFlutuante";
import Vitrine from "./Vitrine";

// Destaque do mascote no início: o humor do dia, o porquê e o que fazer agora.
const FUNDO = {
  radiante: "from-ouro-100 via-ouro-50 to-white",
  feliz: "from-ouro-50 to-white",
  tranquilo: "from-marinho-50/70 to-white",
  preocupado: "from-amber-50 to-white",
  triste: "from-slate-100 to-white",
  saudade: "from-slate-200/70 to-white",
};

const MascoteCartao = () => {
  const { dados: m } = useApi("/aluno/mascote", { frescorMs: 60_000 });
  if (!m?.ativo) return null;
  return (
    <Cartao className={cx("relative overflow-hidden bg-gradient-to-r", FUNDO[m.humor])}>
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
        <div className="flex items-end gap-4 sm:flex sm:flex-col sm:items-center sm:gap-2">
          <Aprovinho humor={m.humor} tamanho={104} className="shrink-0" visual={m.visual} medalha={m.vitrine?.melhorMedalha} />
          <Link to="/aluno/conquistas" className="hidden sm:block" aria-label="Ver troféus e medalhas"><Vitrine vitrine={m.vitrine} /></Link>
          <div className="sm:hidden">
            <p className="text-[0.9375rem] font-semibold text-marinho-900">Aprovinho</p>
            <p className="text-[0.75rem] text-slate-500">{HUMOR_ROTULO[m.humor]} · nível {m.nivel}</p>
            <Link to="/aluno/conquistas" className="mt-1 block"><Vitrine vitrine={m.vitrine} /></Link>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="hidden items-baseline gap-2 sm:flex">
            <p className="text-[0.9375rem] font-semibold text-marinho-900">Aprovinho</p>
            <p className="text-[0.75rem] text-slate-500">está {HUMOR_ROTULO[m.humor].toLowerCase()} · nível {m.nivel}</p>
          </div>
          <p className="relative rounded-xl bg-white px-3.5 py-2.5 text-[0.875rem] leading-snug text-slate-700 shadow-sm ring-1 ring-slate-200/80">
            {m.falas[0]}
          </p>
          <BarraEnergia energia={m.energia} className="max-w-sm" />
          {m.motivos.length > 0 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {m.motivos.map((x) => (
                <li key={x.texto} className="flex items-center gap-1.5 text-[0.75rem] text-slate-600">
                  {x.tom === "bom" ? <Check className="size-3.5 text-emerald-500" aria-hidden /> : <AlertCircle className="size-3.5 text-amber-500" aria-hidden />}
                  {x.texto}
                </li>
              ))}
            </ul>
          )}
        </div>
        <Link to={m.acao.link} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-ouro-400 px-4 text-[0.8125rem] font-semibold text-marinho-950 hover:bg-ouro-300">
          {m.acao.rotulo} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </Cartao>
  );
};

export default MascoteCartao;
