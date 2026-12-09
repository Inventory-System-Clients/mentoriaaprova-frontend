import { Award, Flame, Lock, Medal, Star, Target, Trophy } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { useAuth } from "../../contexts/AuthContext";
import { BarraProgresso, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, cx } from "../../components/ui";
import { MapaCalor } from "../../components/ui/graficos";
import { data, numero } from "../../utils/formato";

const ICONES = { award: Award, flame: Flame, target: Target, star: Star, trophy: Trophy };

const Conquistas = () => {
  const { usuario } = useAuth();
  const { dados: g, erro, carregando, recarregar } = useApi("/aluno/gamificacao");
  const { dados: ranking } = useApi("/aluno/ranking");
  if (carregando && !g) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const obtidas = g.conquistas.filter((c) => c.obtida).length;
  const minha = ranking?.itens?.find((r) => r.usuarioId === usuario?.id);
  const meta = g.metaDiaria;
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Conquistas" descricao="Constância é o que aprova. Sua sequência, seus pontos e suas medalhas." />

      <Cartao className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="flex items-center gap-3 p-4">
          <Flame className={cx("size-8 shrink-0", g.estudouHoje ? "text-orange-500" : "text-slate-300")} aria-hidden />
          <div>
            <p className="text-xl font-semibold leading-none text-marinho-900">{g.sequencia} <span className="text-[0.8125rem] font-normal text-slate-500">{g.sequencia === 1 ? "dia seguido" : "dias seguidos"}</span></p>
            <p className="mt-1 text-[0.7188rem] text-slate-500">{g.estudouHoje ? "Hoje já contou." : "Estude hoje para não perder a sequência."}</p>
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-baseline justify-between text-[0.8125rem]"><span className="font-semibold text-marinho-900">Nível {g.nivel}</span><span className="text-[0.7188rem] text-slate-500">{numero(g.xpNoNivel)}/{numero(g.xpProximoNivel)} XP</span></div>
          <BarraProgresso valor={(g.xpNoNivel / g.xpProximoNivel) * 100} tom="ouro" fina className="mt-2" rotulo="Progresso do nível" />
          <p className="mt-1.5 text-[0.7188rem] text-slate-500">faltam {numero(g.xpProximoNivel - g.xpNoNivel)} XP · {numero(g.xp)} no total</p>
        </div>
        <div className="p-4">
          <div className="flex items-baseline justify-between text-[0.8125rem]"><span className="font-semibold text-marinho-900">Meta de hoje</span><span className={cx("text-[0.7188rem]", meta.atingida ? "font-medium text-emerald-600" : "text-slate-500")}>{meta.atingida ? "batida" : `${meta.xpHoje}/${meta.xp} XP`}</span></div>
          <BarraProgresso valor={(meta.xpHoje / Math.max(1, meta.xp)) * 100} tom={meta.atingida ? "sucesso" : "marinho"} fina className="mt-2" rotulo="Meta diária" />
          {meta.questoes > 0 && <p className="mt-1.5 text-[0.7188rem] text-slate-500">{meta.questoesHoje}/{meta.questoes} questões respondidas</p>}
        </div>
      </Cartao>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          <Cartao className="p-4">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-[0.8125rem] font-semibold text-marinho-900">Últimas 12 semanas</h2>
              <span className="text-[0.7188rem] text-slate-500">{g.diasEstudados84} dias de estudo</span>
            </div>
            <div className="overflow-x-auto pb-1"><MapaCalor calendario={g.calendario} /></div>
          </Cartao>

          <section aria-label="Medalhas">
            <div className="mb-2 flex items-baseline justify-between">
              <h2 className="text-[0.8125rem] font-semibold text-marinho-900">Medalhas</h2>
              <span className="text-[0.7188rem] text-slate-500">{obtidas} de {g.conquistas.length}</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {[...g.conquistas].sort((a, b) => Number(b.obtida) - Number(a.obtida)).map((c) => {
                const Icone = ICONES[c.icone] || Award;
                return (
                  <Cartao key={c.codigo} className={cx("flex items-center gap-3 p-3", !c.obtida && "bg-slate-50")}>
                    <span className={cx("grid size-9 shrink-0 place-items-center rounded-full", c.obtida ? "bg-ouro-400 text-marinho-950" : "bg-slate-200/70 text-slate-400")}>
                      {c.obtida ? <Icone className="size-4" aria-hidden /> : <Lock className="size-3.5" aria-hidden />}
                    </span>
                    <div className="min-w-0">
                      <p className={cx("truncate text-[0.8125rem] font-medium", c.obtida ? "text-marinho-900" : "text-slate-500")}>{c.titulo}</p>
                      <p className="truncate text-[0.7188rem] text-slate-500">{c.obtida ? `Conquistada em ${data(c.obtidaEm)}` : c.descricao}</p>
                    </div>
                  </Cartao>
                );
              })}
            </div>
          </section>
        </div>

        <Cartao className="self-start">
          <CabecalhoCartao titulo="Ranking · 30 dias" icone={Medal} acao={minha && <span className="text-[0.7188rem] text-slate-500">você: {minha.posicao}º</span>} />
          {!ranking?.ativo ? <p className="px-4 py-3 text-[0.8125rem] text-slate-500">O ranking está desativado.</p> : ranking.itens.length === 0 ? <p className="px-4 py-3 text-[0.8125rem] text-slate-500">Ninguém pontuou ainda neste período.</p> : (
            <ol className="divide-y divide-slate-100">
              {ranking.itens.slice(0, 10).map((r) => (
                <li key={r.usuarioId} className={cx("flex items-center gap-3 px-4 py-1.5 text-[0.8125rem]", r.usuarioId === usuario?.id && "bg-ouro-50")}>
                  <span className={cx("w-5 text-right text-[0.75rem] font-semibold tabular-nums", r.posicao <= 3 ? "text-ouro-500" : "text-slate-400")}>{r.posicao}</span>
                  <span className="min-w-0 flex-1 truncate text-slate-800">{r.nome}{r.usuarioId === usuario?.id && <span className="text-slate-400"> (você)</span>}</span>
                  <span className="text-[0.75rem] tabular-nums text-slate-500">{numero(r.xp)}</span>
                </li>
              ))}
            </ol>
          )}
        </Cartao>
      </div>
    </div>
  );
};

export default Conquistas;
