import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Lock, PlayCircle, RotateCcw, PlayIcon, Circle, Info } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { AnelProgresso, Botao, Cartao, CarregandoPagina, ErroCarga, Modal, Vazio, useAviso, cx } from "../../components/ui";
import { TIPO_CICLO, pct } from "../../utils/formato";

const IconeStatus = ({ status }) => {
  if (status === "aprovado") return <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-label="Aprovada" />;
  if (status === "bloqueado") return <Lock className="size-4 shrink-0 text-slate-300" aria-label="Bloqueada" />;
  if (status === "em_andamento") return <RotateCcw className="size-4 shrink-0 text-ouro-500" aria-label="Em andamento" />;
  return <Circle className="size-4 shrink-0 text-marinho-300" aria-label="Disponível" />;
};

const LinhaCiclo = ({ ciclo, destaque, aoIniciar, iniciando }) => {
  const rotuloBotao = ciclo.avaliacaoAbertaId ? "Continuar" : ciclo.status === "aprovado" ? "Refazer" : ciclo.tentativasUsadas ? "Nova tentativa" : "Começar";
  return (
    <li id={`ciclo-${ciclo.id}`} className={cx("flex flex-wrap items-center gap-3 px-4 py-2.5 sm:flex-nowrap", destaque && "bg-ouro-50/70")}>
      <IconeStatus status={ciclo.status} />
      <div className="min-w-0 flex-1">
        <p className={cx("text-[0.8125rem] font-medium", ciclo.status === "bloqueado" ? "text-slate-400" : "text-slate-800")}>{ciclo.conteudo?.nome || ciclo.titulo}</p>
        <p className="text-[0.7188rem] text-slate-500">
          {TIPO_CICLO[ciclo.tipo]} · {ciclo.questoesPrevistas} questões · aprovação com {ciclo.percentualMinimo}%
          {ciclo.tentativasUsadas > 0 && ` · melhor nota ${pct(ciclo.melhorPercentual)}`}
          {ciclo.tentativasRestantes !== null && ciclo.status !== "aprovado" && ` · ${ciclo.tentativasRestantes} tentativa(s) restante(s)`}
        </p>
        {ciclo.motivoBloqueio && <p className="mt-0.5 text-[0.7188rem] text-slate-400">{ciclo.motivoBloqueio}</p>}
      </div>
      {ciclo.status !== "bloqueado" && (
        <Botao
          tamanho="sm"
          variante={ciclo.status === "aprovado" ? "secundario" : ciclo.avaliacaoAbertaId || ciclo.status === "em_andamento" ? "destaque" : "primario"}
          icone={ciclo.status === "aprovado" ? RotateCcw : PlayIcon}
          onClick={() => aoIniciar(ciclo)}
          carregando={iniciando === ciclo.id}
          disabled={ciclo.tentativasRestantes === 0 && ciclo.status !== "aprovado"}
          className={ciclo.status === "aprovado" ? "ml-auto sm:ml-0" : "w-full sm:w-auto"}
        >
          {rotuloBotao}
        </Botao>
      )}
    </li>
  );
};

const ModalAulas = ({ alvo, mentoriaId, aoFechar }) => {
  const caminho = alvo ? `/aluno/mentorias/${mentoriaId}/aulas?metaId=${alvo.metaId}&disciplinaId=${alvo.disciplinaId}` : null;
  const { dados, carregando, erro } = useApi(caminho, { ativo: Boolean(alvo) });
  return (
    <Modal aberto={Boolean(alvo)} aoFechar={aoFechar} titulo={`Videoaulas · ${alvo?.nome || ""}`}>
      {carregando ? <p className="text-sm text-slate-500">Carregando aulas…</p> : erro ? <p className="text-sm text-red-600">{erro.message}</p> : !dados?.length ? (
        <Vazio icone={PlayCircle} titulo="Sem videoaulas nesta etapa" descricao="Esta disciplina é só de questões nesta meta." />
      ) : (
        <div className="space-y-4">
          {dados.map((r) => (
            <div key={r.id}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{r.titulo}</p>
              <ul className="divide-y divide-slate-100 rounded-lg ring-1 ring-slate-200">
                {r.aulas.map((a) => (
                  <li key={a.id}>
                    <Link to={`/aluno/aulas/${a.id}`} className="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50">
                      {a.concluida ? <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-label="Concluída" /> : <PlayCircle className="size-4 shrink-0 text-marinho-400" aria-hidden />}
                      <span className="flex-1 text-sm text-slate-800">{a.titulo}</span>
                      {a.percentual > 0 && !a.concluida && <span className="text-xs text-slate-500">{a.percentual}%</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
};

// Linha do tempo das metas: mostra onde o aluno está e troca de meta sem rolar a página.
const LinhaMetas = ({ metas, selecionada, aoEscolher }) => {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.querySelector('[aria-current="step"]')?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [selecionada]);
  return (
    <div ref={ref} className="-mx-3 overflow-x-auto px-3 pb-1 sm:mx-0 sm:px-0">
      <ol className="flex min-w-max items-center">
        {metas.map((m, i) => {
          const ativa = m.id === selecionada;
          return (
            <li key={m.id} className="flex items-center">
              {i > 0 && <span className={cx("h-px w-4 sm:w-6", m.status === "bloqueada" ? "bg-slate-200" : "bg-ouro-300")} aria-hidden />}
              <button type="button" onClick={() => aoEscolher(m.id)} aria-current={ativa ? "step" : undefined} title={`${m.titulo} · ${m.aprovados}/${m.total}`}
                className={cx("relative grid size-9 place-items-center rounded-full text-[0.75rem] font-semibold tabular-nums transition-all",
                  ativa && "ring-2 ring-marinho-900 ring-offset-2 ring-offset-[#f6f7f9]",
                  m.status === "concluida" ? "bg-emerald-500 text-white" : m.status === "bloqueada" ? "bg-slate-200 text-slate-400" : "bg-ouro-400 text-marinho-950")}>
                {m.status === "concluida" ? <CheckCircle2 className="size-4" aria-hidden /> : m.status === "bloqueada" ? <Lock className="size-3.5" aria-hidden /> : String(m.numero || i + 1).padStart(2, "0")}
                {m.status !== "concluida" && m.status !== "bloqueada" && m.percentual > 0 && (
                  <svg className="absolute inset-0 -rotate-90" viewBox="0 0 36 36" aria-hidden><circle cx="18" cy="18" r="16.5" fill="none" stroke="#0b1f3a" strokeWidth="2" strokeDasharray={`${(m.percentual / 100) * 103.7} 103.7`} strokeLinecap="round" /></svg>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

const Trilha = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const cicloDestaque = Number(params.get("ciclo")) || null;
  const navegar = useNavigate();
  const avisar = useAviso();
  const { dados: t, erro, carregando, recarregar } = useApi(`/aluno/mentorias/${id}`);
  const [escolhida, setEscolhida] = useState(null);
  const [iniciando, setIniciando] = useState(null);
  const [aulas, setAulas] = useState(null);

  // Meta em que o aluno está (ou a do ciclo pedido na URL).
  const metaAtual = useMemo(() => {
    if (!t) return null;
    const alvo = cicloDestaque || t.proximoPasso?.ciclo.id;
    return t.metas.find((m) => m.disciplinas.some((d) => d.ciclos.some((c) => c.id === alvo)))?.id ?? t.metas[0]?.id;
  }, [t, cicloDestaque]);
  const selecionada = escolhida ?? metaAtual;
  useEffect(() => {
    if (cicloDestaque) setTimeout(() => document.getElementById(`ciclo-${cicloDestaque}`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 150);
  }, [cicloDestaque]);

  const iniciar = async (ciclo) => {
    if (ciclo.avaliacaoAbertaId) return navegar(`/aluno/avaliacoes/${ciclo.avaliacaoAbertaId}`);
    setIniciando(ciclo.id);
    try {
      const r = await api.post(`/aluno/ciclos/${ciclo.id}/avaliacoes`);
      navegar(`/aluno/avaliacoes/${r.avaliacaoId}`);
    } catch (e) {
      avisar(e.message, "erro");
      recarregar();
    } finally {
      setIniciando(null);
    }
  };

  if (carregando && !t) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const idx = t.metas.findIndex((m) => m.id === selecionada);
  const meta = t.metas[idx];
  const proximo = t.proximoPasso?.ciclo;

  return (
    <div className="space-y-4">
      <Link to="/aluno/mentorias" className="inline-flex items-center gap-1 text-[0.7812rem] font-medium text-slate-500 hover:text-marinho-800"><ArrowLeft className="size-3.5" aria-hidden /> Minhas mentorias</Link>

      <header className="flex flex-wrap items-center gap-4">
        <AnelProgresso valor={t.progresso.percentual} tamanho={56} espessura={5}>
          <span className="text-[0.8125rem] font-semibold text-marinho-900">{t.progresso.percentual}%</span>
        </AnelProgresso>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold tracking-tight text-marinho-900">{t.mentoria.nome}</h1>
          <p className="text-[0.7812rem] text-slate-500">{t.progresso.aprovados} de {t.progresso.total} etapas aprovadas{t.mentoria.banca ? ` · banca ${t.mentoria.banca}` : ""}</p>
        </div>
        {proximo && (
          <Botao variante="destaque" icone={PlayIcon} carregando={iniciando === proximo.id} onClick={() => iniciar(proximo)} className="w-full sm:w-auto">
            {proximo.avaliacaoAbertaId ? "Continuar prova" : "Próxima etapa"}
          </Botao>
        )}
      </header>

      {!t.regras.progressaoLivre && (
        <p className="flex items-start gap-1.5 text-[0.75rem] text-slate-500">
          <Info className="mt-px size-3.5 shrink-0" aria-hidden />
          Cada etapa é aprovada com {t.regras.percentualMinimoAvaliacao}% de acertos. A próxima meta de uma disciplina abre quando você aprova {t.regras.percentualConclusaoMeta}% das etapas dela na meta atual.
        </p>
      )}

      {t.metas.length === 0 ? (
        <Cartao><Vazio titulo="Trilha em preparação" descricao="As metas desta mentoria ainda estão sendo publicadas pela equipe." /></Cartao>
      ) : (
        <>
          <LinhaMetas metas={t.metas} selecionada={selecionada} aoEscolher={setEscolhida} />
          {meta && (
            <section aria-label={meta.titulo} className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className={cx("truncate text-[0.9375rem] font-semibold", meta.status === "bloqueada" ? "text-slate-500" : "text-marinho-900")}>{meta.titulo}</h2>
                  <p className="text-[0.75rem] text-slate-500">{meta.aprovados} de {meta.total} etapas · {meta.status === "concluida" ? "concluída" : meta.status === "bloqueada" ? "bloqueada" : `${meta.percentual}% feito`}</p>
                </div>
                <div className="flex gap-1">
                  <Botao tamanho="sm" variante="secundario" icone={ChevronLeft} disabled={idx <= 0} onClick={() => setEscolhida(t.metas[idx - 1].id)} aria-label="Meta anterior" />
                  <Botao tamanho="sm" variante="secundario" icone={ChevronRight} disabled={idx >= t.metas.length - 1} onClick={() => setEscolhida(t.metas[idx + 1].id)} aria-label="Próxima meta" />
                </div>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                {meta.disciplinas.map((d) => (
                  <Cartao key={d.id} className="self-start overflow-hidden">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="size-2 shrink-0 rounded-full" style={{ background: d.cor || "#d6a640" }} aria-hidden />
                        <p className="truncate text-[0.8125rem] font-semibold text-marinho-900">{d.nome}</p>
                        <span className={cx("text-[0.7188rem] tabular-nums", d.aprovados === d.total ? "font-medium text-emerald-600" : "text-slate-400")}>{d.aprovados}/{d.total}</span>
                      </div>
                      <Botao tamanho="sm" variante="fantasma" icone={PlayCircle} onClick={() => setAulas({ metaId: meta.id, disciplinaId: d.id, nome: d.nome })}>Aulas</Botao>
                    </div>
                    <ul className="divide-y divide-slate-100">
                      {d.ciclos.map((c) => <LinhaCiclo key={c.id} ciclo={c} destaque={c.id === cicloDestaque || c.id === proximo?.id} aoIniciar={iniciar} iniciando={iniciando} />)}
                    </ul>
                  </Cartao>
                ))}
              </div>
            </section>
          )}
        </>
      )}
      <ModalAulas alvo={aulas} mentoriaId={id} aoFechar={() => setAulas(null)} />
    </div>
  );
};

export default Trilha;
