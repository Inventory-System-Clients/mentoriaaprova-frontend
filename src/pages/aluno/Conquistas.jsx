import { useState } from "react";
import { CalendarCheck, Check, Flame, History, Lock, Medal, Shirt, Trophy } from "lucide-react";
import { useApi, invalidarCache } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { BarraProgresso, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, cx, useAviso } from "../../components/ui";
import { MapaCalor } from "../../components/ui/graficos";
import { Aprovinho } from "../../components/mascote/Aprovinho";
import { NIVEL, SeloConquista } from "../../components/mascote/Vitrine";
import { data, numero } from "../../utils/formato";

const CATEGORIAS = [
  ["trilha", "Trilha: metas e mentorias"],
  ["presenca", "Presença no mês"],
  ["aulas", "Aulas"],
  ["provas", "Provas e questões"],
  ["constancia", "Constância"],
  ["participacao", "Participação"],
];
const ORDEM_NIVEL = ["bronze", "prata", "ouro"];

// Guarda-roupa: cada parte do Aprovinho com os itens liberados pelo nível.
const GuardaRoupa = ({ medalha }) => {
  const avisar = useAviso();
  const { dados, recarregar } = useApi("/aluno/mascote/guarda-roupa");
  const [salvando, setSalvando] = useState(null);
  if (!dados) return <div className="h-64 animate-pulse rounded-lg bg-slate-100" />;
  const vestir = async (parte, id) => {
    setSalvando(`${parte}:${id}`);
    try {
      await api.put("/aluno/mascote/visual", { [parte]: id });
      invalidarCache("/aluno/mascote");
      recarregar();
    } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(null); }
  };
  const proximo = dados.itens.filter((i) => !i.liberado).sort((a, b) => a.nivel - b.nivel)[0];
  return (
    <div className="grid gap-4 sm:grid-cols-[11rem_minmax(0,1fr)]">
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-ouro-50 to-white p-3 ring-1 ring-ouro-100">
        <Aprovinho humor="feliz" tamanho={120} visual={dados.visual} medalha={medalha} titulo="Seu Aprovinho" />
        <p className="text-[0.75rem] font-medium text-marinho-900">Nível {dados.nivel}</p>
        {proximo && <p className="text-center text-[0.6875rem] text-slate-500">Próxima roupa no nível {proximo.nivel}: {proximo.nome.toLowerCase()}</p>}
      </div>
      <div className="space-y-3">
        {Object.entries(dados.partes).map(([parte, nome]) => {
          const itens = dados.itens.filter((i) => i.parte === parte);
          const atual = dados.visual[parte];
          return (
            <div key={parte}>
              <p className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-slate-400">{nome}</p>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => vestir(parte, null)} disabled={!atual || Boolean(salvando)} aria-pressed={!atual}
                  className={cx("h-8 rounded-md px-2.5 text-[0.75rem] ring-1 transition-colors", !atual ? "bg-marinho-900 text-white ring-marinho-900" : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50")}>
                  Nada
                </button>
                {itens.map((i) => {
                  const ativo = atual === i.id;
                  return (
                    <button key={i.id} type="button" onClick={() => vestir(parte, i.id)} disabled={!i.liberado || ativo || Boolean(salvando)} aria-pressed={ativo}
                      title={i.liberado ? i.nome : `Libera no nível ${i.nivel}`}
                      className={cx("inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[0.75rem] ring-1 transition-colors",
                        ativo ? "bg-marinho-900 text-white ring-marinho-900" : i.liberado ? "bg-white text-marinho-900 ring-slate-200 hover:bg-ouro-50 hover:ring-ouro-300" : "cursor-not-allowed bg-slate-50 text-slate-400 ring-slate-200")}>
                      {ativo ? <Check className="size-3.5" aria-hidden /> : !i.liberado && <Lock className="size-3" aria-hidden />}
                      {i.nome}
                      {!i.liberado && <span className="text-[0.6562rem]">nív. {i.nivel}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PresencaMes = ({ p }) => {
  const maximo = Math.max(...p.metas.map((m) => m.dias));
  return (
    <div className="p-4">
      <div className="flex items-baseline justify-between text-[0.8125rem]">
        <span className="flex items-center gap-1.5 font-semibold text-marinho-900"><CalendarCheck className="size-4 text-ouro-500" aria-hidden />Presença em {p.mes}</span>
        <span className="text-[0.7188rem] text-slate-500">{p.dias} {p.dias === 1 ? "dia" : "dias"}</span>
      </div>
      <div className="relative mt-3 h-2 rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-ouro-400 transition-[width]" style={{ width: `${Math.min(100, (p.dias / maximo) * 100)}%` }} />
        {p.metas.map((m) => (
          <span key={m.nivel} className={cx("absolute top-1/2 grid size-4 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ring-2 ring-white", p.dias >= m.dias ? NIVEL[m.nivel].fundo : "bg-slate-300")}
            style={{ left: `${(m.dias / maximo) * 100}%` }} title={`${NIVEL[m.nivel].rotulo}: ${m.dias} dias`} />
        ))}
      </div>
      <p className="mt-2.5 text-[0.7188rem] text-slate-500">
        Entre em {p.metas.map((m) => m.dias).join(", ").replace(/, ([^,]*)$/, " e $1")} dias diferentes no mês para ganhar os troféus de bronze, prata e ouro. Todo mês vale de novo.
      </p>
    </div>
  );
};

const Conquistas = () => {
  const { dados: g, erro, carregando, recarregar } = useApi("/aluno/gamificacao");
  const { dados: ranking } = useApi("/aluno/ranking");
  const [todoHistorico, setTodoHistorico] = useState(false);
  if (carregando && !g) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const obtidas = g.conquistas.filter((c) => c.obtida).length;
  const trofeus = g.historico.filter((h) => h.tipo === "trofeu").length;
  const medalhas = g.historico.filter((h) => h.tipo === "medalha").length;
  const melhorMedalha = [...ORDEM_NIVEL].reverse().find((n) => g.historico.some((h) => h.tipo === "medalha" && h.nivel === n)) || null;
  const minha = ranking?.itens?.find((r) => r.eu);
  const meta = g.metaDiaria;
  const historico = todoHistorico ? g.historico : g.historico.slice(0, 8);
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Conquistas" descricao="Constância é o que aprova. Sua sequência, seus troféus, suas medalhas e as roupas do Aprovinho." />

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
          <Cartao>
            <CabecalhoCartao titulo="Guarda-roupa do Aprovinho" icone={Shirt} descricao="Cada nível de XP libera uma roupa nova. Ele usa a medalha mais valiosa que você ganhou." />
            <div className="p-4"><GuardaRoupa medalha={melhorMedalha} /></div>
          </Cartao>

          <Cartao><PresencaMes p={g.presencaMes} /></Cartao>

          <section aria-label="Troféus e medalhas" className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[0.8125rem] font-semibold text-marinho-900">Troféus e medalhas</h2>
              <span className="flex items-center gap-3 text-[0.7188rem] text-slate-500">
                <span className="inline-flex items-center gap-1"><Trophy className="size-3.5 text-ouro-500" aria-hidden />{trofeus} {trofeus === 1 ? "troféu" : "troféus"}</span>
                <span className="inline-flex items-center gap-1"><Medal className="size-3.5 text-ouro-500" aria-hidden />{medalhas} {medalhas === 1 ? "medalha" : "medalhas"}</span>
                <span>{obtidas} de {g.conquistas.length} tipos</span>
              </span>
            </div>
            {CATEGORIAS.map(([cat, nome]) => {
              const itens = g.conquistas.filter((c) => c.categoria === cat);
              if (!itens.length) return null;
              return (
                <div key={cat}>
                  <h3 className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-slate-400">{nome}</h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {itens.map((c) => (
                      <Cartao key={c.codigo} className={cx("flex items-center gap-3 p-3", !c.obtida && "bg-slate-50")}>
                        {c.obtida ? <SeloConquista conquista={c} /> : <span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-200/70 text-slate-400"><Lock className="size-3.5" aria-hidden /></span>}
                        <div className="min-w-0 flex-1">
                          <p className={cx("truncate text-[0.8125rem] font-medium", c.obtida ? "text-marinho-900" : "text-slate-500")}>
                            {c.titulo}
                            {c.vezes > 1 && <span className="ml-1.5 rounded bg-ouro-100 px-1 text-[0.6562rem] font-semibold text-ouro-700">{c.vezes}x</span>}
                          </p>
                          <p className="truncate text-[0.7188rem] text-slate-500">
                            {c.obtida ? `${c.vezes > 1 ? "Última em" : "Conquistada em"} ${data(c.obtidaEm)}` : c.descricao}
                          </p>
                        </div>
                        <span className={cx("shrink-0 text-[0.6562rem] font-semibold uppercase tracking-wide", c.obtida ? "text-slate-500" : "text-slate-300")}>
                          {c.tipo === "trofeu" ? "Troféu" : "Medalha"} · {NIVEL[c.nivel]?.rotulo}
                        </span>
                      </Cartao>
                    ))}
                  </div>
                </div>
              );
            })}
          </section>

          <Cartao className="p-4">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-[0.8125rem] font-semibold text-marinho-900">Últimas 12 semanas</h2>
              <span className="text-[0.7188rem] text-slate-500">{g.diasEstudados84} dias de estudo</span>
            </div>
            <div className="overflow-x-auto pb-1"><MapaCalor calendario={g.calendario} /></div>
          </Cartao>
        </div>

        <div className="space-y-4 self-start">
          <Cartao>
            <CabecalhoCartao titulo="Histórico" icone={History} descricao="Tudo o que você já ganhou" />
            {g.historico.length === 0 ? <p className="px-4 py-3 text-[0.8125rem] text-slate-500">Seu primeiro troféu está a algumas aulas de distância.</p> : (
              <>
                <ol className="divide-y divide-slate-100">
                  {historico.map((h) => (
                    <li key={h.id} className="flex items-center gap-3 px-4 py-2">
                      <SeloConquista conquista={h} tamanho="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[0.8125rem] text-slate-800">{h.titulo}</p>
                        <p className="truncate text-[0.6875rem] text-slate-500">{[h.contexto, data(h.em)].filter(Boolean).join(" · ")}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                {g.historico.length > 8 && (
                  <button type="button" onClick={() => setTodoHistorico(!todoHistorico)} className="w-full border-t border-slate-100 py-2 text-[0.75rem] font-medium text-marinho-700 hover:bg-slate-50">
                    {todoHistorico ? "Mostrar menos" : `Ver tudo (${g.historico.length})`}
                  </button>
                )}
              </>
            )}
          </Cartao>

          <Cartao>
            <CabecalhoCartao titulo="Ranking · 30 dias" icone={Medal} acao={minha && <span className="text-[0.7188rem] text-slate-500">você: {minha.posicao}º</span>} />
            {!ranking?.ativo ? <p className="px-4 py-3 text-[0.8125rem] text-slate-500">O ranking está desativado.</p> : ranking.itens.length === 0 ? <p className="px-4 py-3 text-[0.8125rem] text-slate-500">Ninguém pontuou ainda neste período.</p> : (
              <ol className="divide-y divide-slate-100">
                {ranking.itens.slice(0, 10).map((r) => (
                  <li key={r.posicao} className={cx("flex items-center gap-3 px-4 py-1.5 text-[0.8125rem]", r.eu && "bg-ouro-50")}>
                    <span className={cx("w-5 text-right text-[0.75rem] font-semibold tabular-nums", r.posicao <= 3 ? "text-ouro-500" : "text-slate-400")}>{r.posicao}</span>
                    <span className="min-w-0 flex-1 truncate text-slate-800">{r.nome}{r.eu && <span className="text-slate-400"> (você)</span>}</span>
                    <span className="text-[0.75rem] tabular-nums text-slate-500">{numero(r.xp)}</span>
                  </li>
                ))}
              </ol>
            )}
          </Cartao>
        </div>
      </div>
    </div>
  );
};

export default Conquistas;
