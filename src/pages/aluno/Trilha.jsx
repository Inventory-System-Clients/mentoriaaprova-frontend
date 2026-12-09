import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ChevronDown, Lock, PlayCircle, RotateCcw, PlayIcon, Circle, Info } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { AnelProgresso, BarraProgresso, Botao, Cartao, CarregandoPagina, ErroCarga, Modal, Selo, Vazio, useAviso, cx } from "../../components/ui";
import { TIPO_CICLO, pct } from "../../utils/formato";

const IconeStatus = ({ status }) => {
  if (status === "aprovado") return <CheckCircle2 className="size-5 shrink-0 text-emerald-500" aria-label="Aprovada" />;
  if (status === "bloqueado") return <Lock className="size-5 shrink-0 text-slate-300" aria-label="Bloqueada" />;
  if (status === "em_andamento") return <RotateCcw className="size-5 shrink-0 text-ouro-500" aria-label="Em andamento" />;
  return <Circle className="size-5 shrink-0 text-marinho-300" aria-label="Disponível" />;
};

const LinhaCiclo = ({ ciclo, destaque, aoIniciar, iniciando }) => {
  const rotuloBotao = ciclo.avaliacaoAbertaId ? "Continuar" : ciclo.status === "aprovado" ? "Refazer" : ciclo.tentativasUsadas ? "Nova tentativa" : "Começar";
  return (
    <li id={`ciclo-${ciclo.id}`} className={cx("flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap", destaque && "bg-ouro-50")}>
      <IconeStatus status={ciclo.status} />
      <div className="min-w-0 flex-1">
        <p className={cx("text-sm font-medium", ciclo.status === "bloqueado" ? "text-slate-400" : "text-slate-800")}>{ciclo.conteudo?.nome || ciclo.titulo}</p>
        <p className="text-xs text-slate-500">
          {TIPO_CICLO[ciclo.tipo]} · {ciclo.questoesPrevistas} questões · aprovação com {ciclo.percentualMinimo}%
          {ciclo.tentativasUsadas > 0 && ` · melhor nota ${pct(ciclo.melhorPercentual)}`}
          {ciclo.tentativasRestantes !== null && ciclo.status !== "aprovado" && ` · ${ciclo.tentativasRestantes} tentativa(s) restante(s)`}
        </p>
        {ciclo.motivoBloqueio && <p className="mt-0.5 text-xs text-slate-400">{ciclo.motivoBloqueio}</p>}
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

const Trilha = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const cicloDestaque = Number(params.get("ciclo")) || null;
  const navegar = useNavigate();
  const avisar = useAviso();
  const { dados: t, erro, carregando, recarregar } = useApi(`/aluno/mentorias/${id}`);
  const [abertas, setAbertas] = useState(new Set());
  const [iniciando, setIniciando] = useState(null);
  const [aulas, setAulas] = useState(null);

  // Abre a meta em que o aluno está (ou a do ciclo pedido na URL).
  const metaAtual = useMemo(() => {
    if (!t) return null;
    const alvo = cicloDestaque || t.proximoPasso?.ciclo.id;
    return t.metas.find((m) => m.disciplinas.some((d) => d.ciclos.some((c) => c.id === alvo)))?.id ?? t.metas[0]?.id;
  }, [t, cicloDestaque]);
  useEffect(() => {
    if (metaAtual) setAbertas((a) => new Set(a).add(metaAtual));
    if (cicloDestaque) setTimeout(() => document.getElementById(`ciclo-${cicloDestaque}`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 150);
  }, [metaAtual, cicloDestaque]);

  const alternar = (metaId) => setAbertas((a) => { const n = new Set(a); n.has(metaId) ? n.delete(metaId) : n.add(metaId); return n; });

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

  return (
    <div className="space-y-4">
      <Link to="/aluno/mentorias" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-marinho-800"><ArrowLeft className="size-4" aria-hidden /> Minhas mentorias</Link>

      <Cartao className="flex flex-wrap items-center gap-5 p-4 sm:p-5">
        <AnelProgresso valor={t.progresso.percentual} tamanho={84} espessura={7}>
          <span className="text-lg font-bold text-marinho-900">{t.progresso.percentual}%</span>
        </AnelProgresso>
        <div className="min-w-0 flex-1">
          <h1 className="text-[15px] font-semibold text-marinho-900 sm:text-2xl">{t.mentoria.nome}</h1>
          <p className="mt-1 text-sm text-slate-500">{t.progresso.aprovados} de {t.progresso.total} etapas aprovadas{t.mentoria.banca ? ` · banca ${t.mentoria.banca}` : ""}</p>
          {!t.regras.progressaoLivre && (
            <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
              <Info className="mt-px size-3.5 shrink-0" aria-hidden />
              Cada etapa é aprovada com {t.regras.percentualMinimoAvaliacao}% de acertos. A próxima meta de uma disciplina abre quando você aprova {t.regras.percentualConclusaoMeta}% das etapas dela na meta atual.
            </p>
          )}
        </div>
      </Cartao>

      {t.metas.length === 0 ? (
        <Cartao><Vazio titulo="Trilha em preparação" descricao="As metas desta mentoria ainda estão sendo publicadas pela equipe." /></Cartao>
      ) : (
        <ol className="space-y-3">
          {t.metas.map((meta) => {
            const aberta = abertas.has(meta.id);
            return (
              <li key={meta.id}>
                <Cartao className="overflow-hidden">
                  <button type="button" onClick={() => alternar(meta.id)} aria-expanded={aberta} className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-slate-50">
                    <div className={cx("grid size-10 shrink-0 place-items-center rounded-lg text-sm font-bold", meta.status === "concluida" ? "bg-emerald-50 text-emerald-600" : meta.status === "bloqueada" ? "bg-slate-100 text-slate-400" : "bg-ouro-50 text-ouro-600")}>
                      {meta.status === "concluida" ? <CheckCircle2 className="size-5" aria-hidden /> : meta.status === "bloqueada" ? <Lock className="size-4" aria-hidden /> : String(meta.numero || "").padStart(2, "0")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={cx("font-semibold", meta.status === "bloqueada" ? "text-slate-400" : "text-marinho-900")}>{meta.titulo}</p>
                      <div className="mt-1.5 flex items-center gap-3">
                        <BarraProgresso valor={meta.percentual} tom={meta.status === "concluida" ? "sucesso" : "ouro"} fina className="max-w-48 flex-1" rotulo={`Progresso da ${meta.titulo}`} />
                        <span className="text-xs text-slate-500">{meta.aprovados}/{meta.total}</span>
                      </div>
                    </div>
                    <ChevronDown className={cx("size-5 text-slate-400 transition-transform", aberta && "rotate-180")} aria-hidden />
                  </button>
                  {aberta && (
                    <div className="space-y-4 border-t border-slate-100 bg-slate-50/50 p-3 sm:p-4">
                      {meta.disciplinas.map((d) => (
                        <div key={d.id} className="overflow-hidden rounded-lg bg-white ring-1 ring-slate-200">
                          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5">
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="size-2.5 shrink-0 rounded-full" style={{ background: d.cor || "#d6a640" }} aria-hidden />
                              <p className="truncate text-sm font-semibold text-marinho-900">{d.nome}</p>
                              <Selo tom={d.aprovados === d.total ? "sucesso" : "neutro"}>{d.aprovados}/{d.total}</Selo>
                            </div>
                            <Botao tamanho="sm" variante="fantasma" icone={PlayCircle} onClick={() => setAulas({ metaId: meta.id, disciplinaId: d.id, nome: d.nome })}>Aulas</Botao>
                          </div>
                          <ul className="divide-y divide-slate-100">
                            {d.ciclos.map((c) => <LinhaCiclo key={c.id} ciclo={c} destaque={c.id === cicloDestaque} aoIniciar={iniciar} iniciando={iniciando} />)}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </Cartao>
              </li>
            );
          })}
        </ol>
      )}
      <ModalAulas alvo={aulas} mentoriaId={id} aoFechar={() => setAulas(null)} />
    </div>
  );
};

export default Trilha;
