import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Lock, PlayCircle, Radio, RotateCcw, PlayIcon, Circle, Info } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { Abas, AnelProgresso, Botao, Cartao, CarregandoPagina, ErroCarga, Modal, Selo, Vazio, VideoYoutube, useAviso, cx } from "../../components/ui";
import { TIPO_CICLO, dataHora, numero, pct } from "../../utils/formato";
import { Ranking as ListaRanking, PARTES } from "../../components/ranking/Ranking";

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

// Aulas ao vivo publicadas pela equipe: próximas primeiro, depois as gravações.
const AulasAoVivo = ({ aulas }) => {
  const [vendo, setVendo] = useState(null);
  const agora = Date.now();
  const proximas = aulas.filter((a) => new Date(a.inicioEm).getTime() > agora - 3 * 3_600_000 && !a.gravacaoVideoId).reverse();
  const passadas = aulas.filter((a) => !proximas.includes(a));
  if (!aulas.length) return <Cartao><Vazio icone={Radio} titulo="Nenhuma aula ao vivo ainda" descricao="Quando a equipe marcar uma aula ao vivo, ela aparece aqui." /></Cartao>;
  const Item = ({ a }) => {
    const inicio = new Date(a.inicioEm).getTime();
    const agoraAoVivo = !a.gravacaoVideoId && inicio <= agora && agora - inicio < 3 * 3_600_000;
    return (
      <li className="flex flex-wrap items-center gap-3 px-4 py-3">
        <div className="min-w-0 flex-1 basis-48">
          <p className="flex items-center gap-2 truncate text-[0.8125rem] font-medium text-marinho-900">{a.titulo}{agoraAoVivo && <Selo tom="perigo">Ao vivo agora</Selo>}</p>
          <p className="truncate text-[0.7188rem] text-slate-500">{dataHora(a.inicioEm)}{a.descricao ? ` · ${a.descricao}` : ""}</p>
        </div>
        {a.gravacaoVideoId ? (
          <Botao tamanho="sm" variante="secundario" icone={PlayCircle} onClick={() => setVendo(a)}>Assistir gravação</Botao>
        ) : a.linkTransmissao ? (
          <a href={a.linkTransmissao} target="_blank" rel="noreferrer" className={cx("inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[0.8125rem] font-medium", agoraAoVivo ? "bg-ouro-400 text-marinho-950 hover:bg-ouro-300" : "text-marinho-800 ring-1 ring-inset ring-slate-200 hover:bg-slate-50")}>
            <ExternalLink className="size-3.5" aria-hidden />{agoraAoVivo ? "Entrar agora" : "Link da aula"}
          </a>
        ) : <span className="text-[0.7188rem] text-slate-400">Link em breve</span>}
      </li>
    );
  };
  return (
    <div className="space-y-3">
      {proximas.length > 0 && <Cartao><h2 className="border-b border-slate-100 px-4 py-2.5 text-[0.8125rem] font-semibold text-marinho-900">Próximas</h2><ul className="divide-y divide-slate-100">{proximas.map((a) => <Item key={a.id} a={a} />)}</ul></Cartao>}
      {passadas.length > 0 && <Cartao><h2 className="border-b border-slate-100 px-4 py-2.5 text-[0.8125rem] font-semibold text-marinho-900">Já realizadas</h2><ul className="divide-y divide-slate-100">{passadas.map((a) => <Item key={a.id} a={a} />)}</ul></Cartao>}
      {vendo && <Modal aberto aoFechar={() => setVendo(null)} titulo={vendo.titulo} largura="max-w-3xl"><VideoYoutube id={vendo.gravacaoVideoId} titulo={vendo.titulo} /></Modal>}
    </div>
  );
};

const Duvidas = ({ faq }) => {
  const [aberta, setAberta] = useState(0);
  if (!faq.length) return <Cartao><Vazio titulo="Sem dúvidas cadastradas" descricao="Em breve a equipe publica as perguntas mais comuns aqui." /></Cartao>;
  return (
    <Cartao as="div" className="divide-y divide-slate-100">
      {faq.map((f, i) => (
        <div key={i}>
          <button type="button" onClick={() => setAberta(aberta === i ? -1 : i)} aria-expanded={aberta === i} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50">
            <span className="min-w-0 flex-1 text-[0.8125rem] font-medium text-marinho-900">{f.pergunta}</span>
            <ChevronDown className={cx("size-4 shrink-0 text-slate-400 transition-transform", aberta === i && "rotate-180")} aria-hidden />
          </button>
          {aberta === i && <p className="whitespace-pre-line px-4 pb-3 text-[0.8125rem] leading-relaxed text-slate-600">{f.resposta}</p>}
        </div>
      ))}
    </Cartao>
  );
};

// Ranking da mentoria: minha posição, de onde vêm meus pontos e o top 20.
const RankingAluno = ({ mentoriaId }) => {
  const { dados: r, erro, carregando } = useApi(`/aluno/mentorias/${mentoriaId}/ranking`);
  if (carregando && !r) return <Cartao className="h-40 animate-pulse" />;
  if (erro) return <ErroCarga erro={erro} />;
  if (!r.ativo) return <Cartao><Vazio titulo="Ranking desligado" descricao="A equipe desativou o ranking por enquanto." /></Cartao>;
  const eu = r.eu;
  const detalhe = eu && {
    aulas: `${numero(eu.minutos)} min`, participacao: `${eu.diasAtivos} dias`, provas: `${eu.provas} provas, ${eu.aprovacoes} aprovadas`,
    duvidas: `${eu.duvidas} ${eu.duvidas === 1 ? "enviada" : "enviadas"}`, resumos: `${eu.resumos} ${eu.resumos === 1 ? "feito" : "feitos"}`,
  };
  const itens = eu && !r.top.some((l) => l.eu) ? [...r.top, eu] : r.top;
  return (
    <div className="space-y-4">
      {eu && (
        <Cartao className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="grid size-16 shrink-0 place-items-center rounded-xl bg-marinho-900 text-white">
              <span className="text-xl font-bold leading-none">{eu.posicao}º</span>
              <span className="text-[0.625rem] text-marinho-200">de {r.total}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[0.9375rem] font-semibold text-marinho-900">{numero(eu.pontos)} pontos nos últimos {r.periodoDias} dias</p>
              <p className="text-[0.75rem] text-slate-500">Aula assistida, dias de estudo, provas, dúvidas enviadas e resumos nas aulas valem pontos.</p>
            </div>
          </div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-5">
            {PARTES.map((p) => (
              <li key={p.chave} className="rounded-lg bg-slate-50 px-3 py-2">
                <p className="flex items-center gap-1.5 text-[0.7188rem] text-slate-500"><p.icone className="size-3.5" aria-hidden />{p.rotulo}</p>
                <p className="text-[0.9375rem] font-semibold tabular-nums text-marinho-900">{numero(eu.partes[p.chave])} <span className="text-[0.6875rem] font-normal text-slate-400">pts</span></p>
                <p className="truncate text-[0.6875rem] text-slate-500">{detalhe[p.chave]}</p>
              </li>
            ))}
          </ul>
        </Cartao>
      )}
      <ListaRanking itens={itens} pesos={r.pesos} />
    </div>
  );
};

const Trilha = () => {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const aba = params.get("aba") || "trilha";
  const { dados: extras } = useApi(`/aluno/mentorias/${id}/extras`);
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

      <Abas valor={aba} onChange={(v) => setParams(v === "trilha" ? {} : { aba: v }, { replace: true })} abas={[
        { valor: "trilha", rotulo: "Trilha" },
        ...(extras?.videoApresentacao ? [{ valor: "apresentacao", rotulo: "Apresentação" }] : []),
        { valor: "ranking", rotulo: "Ranking" },
        ...(extras?.aoVivo.length ? [{ valor: "aovivo", rotulo: "Aulas ao vivo", contagem: extras.aoVivo.length }] : []),
        ...(extras?.faq.length ? [{ valor: "duvidas", rotulo: "Dúvidas frequentes", contagem: extras.faq.length }] : []),
      ]} />
      {aba === "ranking" && <RankingAluno mentoriaId={id} />}
      {aba === "apresentacao" && extras?.videoApresentacao && <Cartao className="p-3 sm:p-4"><VideoYoutube id={extras.videoApresentacao} titulo={`Apresentação · ${t.mentoria.nome}`} className="mx-auto max-w-4xl" /></Cartao>}
      {aba === "aovivo" && extras && <AulasAoVivo aulas={extras.aoVivo} />}
      {aba === "duvidas" && extras && <Duvidas faq={extras.faq} />}

      {aba === "trilha" && (t.metas.length === 0 ? (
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
      ))}
      <ModalAulas alvo={aulas} mentoriaId={id} aoFechar={() => setAulas(null)} />
    </div>
  );
};

export default Trilha;
