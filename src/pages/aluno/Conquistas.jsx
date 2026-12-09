import { Award, Flame, Lock, Medal, Star, Target, Trophy } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { useAuth } from "../../contexts/AuthContext";
import { BarraProgresso, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, cx } from "../../components/ui";
import { data, numero } from "../../utils/formato";

const ICONES = { award: Award, flame: Flame, target: Target, star: Star, trophy: Trophy };
const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

const Conquistas = () => {
  const { usuario } = useAuth();
  const { dados: g, erro, carregando, recarregar } = useApi("/aluno/gamificacao");
  const { dados: ranking } = useApi("/aluno/ranking");
  if (carregando && !g) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const maxDia = Math.max(1, ...g.ultimos7.map((d) => d.xp));
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Conquistas" descricao="Constância é o que aprova. Acompanhe sua sequência, seus pontos e suas medalhas." />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Cartao className="p-4 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3">
              <span className="grid size-14 place-items-center rounded-2xl bg-orange-50"><Flame className={cx("size-7", g.estudouHoje ? "text-orange-500" : "text-slate-300")} aria-hidden /></span>
              <div><p className="text-2xl font-semibold text-marinho-900">{g.sequencia}</p><p className="text-sm text-slate-500">{g.sequencia === 1 ? "dia seguido" : "dias seguidos"}</p></div>
            </div>
            <div className="min-w-48 flex-1">
              <div className="flex justify-between text-sm"><span className="font-semibold text-marinho-900">Nível {g.nivel}</span><span className="text-slate-500">{numero(g.xpNoNivel)}/{numero(g.xpProximoNivel)} XP</span></div>
              <BarraProgresso valor={(g.xpNoNivel / g.xpProximoNivel) * 100} tom="ouro" className="mt-1.5" rotulo="Progresso do nível" />
              <p className="mt-1 text-xs text-slate-500">{numero(g.xp)} XP acumulados</p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-7 gap-2" aria-label="XP nos últimos 7 dias">
            {g.ultimos7.map((d) => (
              <div key={d.dia} className="flex flex-col items-center gap-1">
                <div className="flex h-20 w-full items-end rounded-md bg-slate-50">
                  <div className={cx("w-full rounded-md", d.xp > 0 ? "bg-ouro-400" : "bg-transparent")} style={{ height: `${(d.xp / maxDia) * 100}%` }} />
                </div>
                <span className="text-[11px] text-slate-500">{DIAS[new Date(`${d.dia}T12:00:00`).getDay()]}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate-600">
            Meta de hoje: <strong>{g.metaDiaria.xpHoje}/{g.metaDiaria.xp} XP</strong>
            {g.metaDiaria.questoes > 0 && <> · {g.metaDiaria.questoesHoje}/{g.metaDiaria.questoes} questões</>}
            {g.metaDiaria.atingida && <span className="ml-2 font-semibold text-emerald-600">Meta batida!</span>}
          </p>
        </Cartao>

        <Cartao>
          <CabecalhoCartao titulo="Ranking (30 dias)" icone={Medal} />
          {!ranking?.ativo ? <p className="px-4 py-3 text-sm text-slate-500">O ranking está desativado.</p> : ranking.itens.length === 0 ? <p className="px-4 py-3 text-sm text-slate-500">Ninguém pontuou ainda neste período.</p> : (
            <ol className="divide-y divide-slate-100">
              {ranking.itens.slice(0, 10).map((r) => (
                <li key={r.usuarioId} className={cx("flex items-center gap-3 px-4 py-2 text-sm", r.usuarioId === usuario?.id && "bg-ouro-50")}>
                  <span className={cx("w-6 text-center font-bold", r.posicao <= 3 ? "text-ouro-500" : "text-slate-400")}>{r.posicao}º</span>
                  <span className="flex-1 truncate font-medium text-slate-800">{r.nome}{r.usuarioId === usuario?.id && " (você)"}</span>
                  <span className="text-slate-500">{numero(r.xp)} XP</span>
                </li>
              ))}
            </ol>
          )}
        </Cartao>
      </div>

      <section aria-label="Medalhas">
        <h2 className="mb-3 text-[15px] font-semibold text-marinho-900">Medalhas</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {g.conquistas.map((c) => {
            const Icone = ICONES[c.icone] || Award;
            return (
              <Cartao key={c.codigo} className={cx("flex items-center gap-4 p-4", !c.obtida && "opacity-60")}>
                <span className={cx("grid size-12 shrink-0 place-items-center rounded-full", c.obtida ? "bg-ouro-400 text-marinho-950" : "bg-slate-100 text-slate-400")}>
                  {c.obtida ? <Icone className="size-6" aria-hidden /> : <Lock className="size-5" aria-hidden />}
                </span>
                <div>
                  <p className="font-semibold text-marinho-900">{c.titulo}</p>
                  <p className="text-xs text-slate-500">{c.descricao}</p>
                  {c.obtida && <p className="mt-0.5 text-[11px] text-ouro-600">Conquistada em {data(c.obtidaEm)}</p>}
                </div>
              </Cartao>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Conquistas;
