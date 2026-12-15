import { useCallback, useEffect, useMemo, useState } from "react";
import { reagirMascote } from "../../components/mascote/eventos";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Award, CheckCircle2, Clock, Flag, Sparkles, XCircle } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { AreaTexto, Botao, Cartao, CarregandoPagina, ErroCarga, Modal, Selecao, Selo, useAviso, cx, BotaoLink } from "../../components/ui";
import { sanitizar } from "../../utils/html";
import { TIPO_CICLO, pct } from "../../utils/formato";

const Html = ({ html, className }) => <div className={cx("conteudo-html", className)} dangerouslySetInnerHTML={{ __html: sanitizar(html) }} />;

const rotuloAlternativa = (tipo, chave) => (tipo === "ce" ? (chave === "certo" ? "Certo" : "Errado") : chave);

const Cronometro = ({ inicio, limite, aoEsgotar }) => {
  const fim = useMemo(() => new Date(inicio).getTime() + limite * 1000, [inicio, limite]);
  const [resta, setResta] = useState(() => Math.max(0, fim - Date.now()));
  useEffect(() => {
    const t = setInterval(() => {
      const r = Math.max(0, fim - Date.now());
      setResta(r);
      if (r === 0) { clearInterval(t); aoEsgotar(); }
    }, 1000);
    return () => clearInterval(t);
  }, [fim, aoEsgotar]);
  const min = Math.floor(resta / 60000);
  const seg = Math.floor((resta % 60000) / 1000);
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold tabular-nums", resta < 60000 ? "bg-red-50 text-red-700" : "bg-marinho-50 text-marinho-800")} role="timer" aria-live={resta < 60000 ? "assertive" : "off"}>
      <Clock className="size-4" aria-hidden /> {String(min).padStart(2, "0")}:{String(seg).padStart(2, "0")}
    </span>
  );
};

const ModalReportar = ({ questaoId, aoFechar }) => {
  const avisar = useAviso();
  const [motivo, setMotivo] = useState("gabarito");
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const enviar = async () => {
    setEnviando(true);
    try {
      await api.post(`/aluno/questoes/${questaoId}/reportar`, { motivo, texto });
      avisar("Obrigado! A equipe vai revisar esta questão.");
      aoFechar();
    } catch (e) {
      avisar(e.message, "erro");
    } finally {
      setEnviando(false);
    }
  };
  return (
    <Modal aberto={Boolean(questaoId)} aoFechar={aoFechar} titulo="Reportar problema na questão" rodape={<><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao onClick={enviar} carregando={enviando} disabled={texto.trim().length < 5}>Enviar</Botao></>}>
      <div className="space-y-4">
        <Selecao rotulo="Tipo de problema" value={motivo} onChange={(e) => setMotivo(e.target.value)}>
          <option value="gabarito">Gabarito errado</option>
          <option value="enunciado">Enunciado com erro</option>
          <option value="desatualizada">Questão desatualizada</option>
          <option value="outro">Outro</option>
        </Selecao>
        <AreaTexto rotulo="Descreva o problema" value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={3000} />
      </div>
    </Modal>
  );
};

const Resultado = ({ r, av }) => (
  <Cartao className={cx("animate-surgir overflow-hidden text-center", r.aprovado ? "ring-emerald-200" : "")}>
    <div className={cx("px-6 py-8", r.aprovado ? "bg-gradient-to-b from-emerald-50 to-white" : "bg-slate-50")}>
      <div className={cx("mx-auto grid size-16 animate-celebrar place-items-center rounded-full", r.aprovado ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500")}>
        {r.aprovado ? <Award className="size-8" aria-hidden /> : <ArrowRight className="size-7" aria-hidden />}
      </div>
      <p className="mt-4 text-4xl font-bold text-marinho-900">{pct(r.percentual)}</p>
      <p className="mt-1 font-semibold text-marinho-900">{r.aprovado ? "Etapa aprovada!" : "Ainda não foi desta vez"}</p>
      <p className="mt-1 text-sm text-slate-500">
        {r.acertos} de {r.total} acertos · mínimo {r.percentualMinimo}%
        {!r.aprovado && " · revise os comentários abaixo e tente de novo"}
      </p>
      {r.xpGanho > 0 && <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-ouro-100 px-3 py-1 text-sm font-semibold text-ouro-700"><Sparkles className="size-4" aria-hidden /> +{r.xpGanho} XP</p>}
      {r.conquistas?.length > 0 && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {r.conquistas.map((c) => <Selo key={c.codigo} tom="ouro"><Award className="size-3" aria-hidden /> Conquista: {c.titulo}</Selo>)}
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {av.ciclo && <BotaoLink to={`/aluno/mentorias/${av.ciclo.mentoriaId}?ciclo=${av.ciclo.id}`}>Voltar para a trilha</BotaoLink>}
      </div>
    </div>
  </Cartao>
);

const Avaliacao = () => {
  const { id } = useParams();
  const avisar = useAviso();
  const { dados: av, erro, carregando, recarregar, setDados } = useApi(`/aluno/avaliacoes/${id}`);
  const [atual, setAtual] = useState(0);
  const [salvando, setSalvando] = useState(null);
  const [confirmar, setConfirmar] = useState(false);
  const [finalizando, setFinalizando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [reportar, setReportar] = useState(null);

  const responder = async (questao, resposta) => {
    const anterior = questao.resposta;
    setDados((d) => ({ ...d, questoes: d.questoes.map((q) => (q.id === questao.id ? { ...q, resposta } : q)) }));
    setSalvando(questao.id);
    try {
      await api.put(`/aluno/avaliacoes/${id}/respostas`, { questaoId: questao.id, resposta });
    } catch (e) {
      setDados((d) => ({ ...d, questoes: d.questoes.map((q) => (q.id === questao.id ? { ...q, resposta: anterior } : q)) }));
      avisar(e.message, "erro");
    } finally {
      setSalvando(null);
    }
  };

  const finalizar = useCallback(async () => {
    setFinalizando(true);
    try {
      const r = await api.post(`/aluno/avaliacoes/${id}/finalizar`);
      setResultado(r);
      setConfirmar(false);
      reagirMascote(r.aprovado ? "aprovado" : "reprovado", { percentual: r.percentual });
      r.conquistas?.forEach((c, i) => setTimeout(() => reagirMascote("conquista", { titulo: c.titulo }), 9000 * (i + 1)));
      await recarregar();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      avisar(e.message, "erro");
      recarregar();
    } finally {
      setFinalizando(false);
    }
  }, [id, recarregar, avisar]);

  const esgotou = useCallback(() => { avisar("O tempo acabou. Sua avaliação foi entregue.", "erro"); recarregar(); }, [avisar, recarregar]);

  // Atalhos: A–E ou 1–5 marcam (C/E no Certo/Errado), ← → navegam, Enter avança.
  useEffect(() => {
    if (!av || av.status !== "aberta" || confirmar || reportar) return undefined;
    const tecla = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(e.target.tagName)) return;
      if (salvando) return;
      const questao = av.questoes[atual];
      if (!questao) return;
      const chaves = Object.keys(questao.alternativas);
      const k = e.key.toLowerCase();
      let escolha = null;
      if (questao.tipo === "ce") escolha = k === "c" || k === "1" ? "certo" : k === "e" || k === "2" ? "errado" : null;
      else if (/^[1-5]$/.test(k)) escolha = chaves[Number(k) - 1];
      else if (/^[a-e]$/.test(k)) escolha = chaves.find((c) => c.toLowerCase() === k);
      if (escolha && chaves.includes(escolha)) { e.preventDefault(); responder(questao, escolha); return; }
      if (e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); setAtual((i) => Math.min(av.questoes.length - 1, i + 1)); }
      if (e.key === "ArrowLeft") { e.preventDefault(); setAtual((i) => Math.max(0, i - 1)); }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  if (carregando && !av) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;

  const respondidas = av.questoes.filter((q) => q.resposta).length;
  const finalizada = av.status === "finalizada";
  const q = av.questoes[atual];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {av.ciclo && (
        <Link to={`/aluno/mentorias/${av.ciclo.mentoriaId}?ciclo=${av.ciclo.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-marinho-800">
          <ArrowLeft className="size-4" aria-hidden /> Voltar para a trilha
        </Link>
      )}

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-ouro-600">{av.ciclo ? `${av.ciclo.meta} · ${TIPO_CICLO[av.ciclo.tipo]}` : "Avaliação"} · tentativa {av.tentativaNumero}</p>
          <h1 className="mt-1 text-[0.9375rem] font-semibold text-marinho-900">{av.ciclo?.disciplina || av.ciclo?.titulo}</h1>
          <p className="text-sm text-slate-500">{av.ciclo?.titulo}</p>
        </div>
        {!finalizada && av.tempoLimiteSegundos && <Cronometro inicio={av.iniciadoEm} limite={av.tempoLimiteSegundos} aoEsgotar={esgotou} />}
      </header>

      {finalizada && (resultado ? <Resultado r={resultado} av={av} /> : av.resultado && (
        <Cartao className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            {av.resultado.aprovado ? <CheckCircle2 className="size-7 text-emerald-500" aria-hidden /> : <XCircle className="size-7 text-red-400" aria-hidden />}
            <div>
              <p className="font-semibold text-marinho-900">{av.resultado.aprovado ? "Aprovada" : "Não aprovada"} · {pct(av.resultado.percentual)}</p>
              <p className="text-sm text-slate-500">{av.resultado.acertos} de {av.resultado.total} acertos · mínimo {av.percentualMinimo}%</p>
            </div>
          </div>
          {av.origem === "legado" && <Selo>Feita na plataforma anterior</Selo>}
        </Cartao>
      ))}

      {!finalizada && (
        <Cartao className="p-4">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">{respondidas} de {av.questoes.length} respondidas</span>
            <Botao tamanho="sm" variante="destaque" onClick={() => setConfirmar(true)}>Entregar avaliação</Botao>
          </div>
          <nav className="flex flex-wrap gap-1.5" aria-label="Mapa de questões">
            {av.questoes.map((x, i) => (
              <button
                key={x.id}
                type="button"
                onClick={() => setAtual(i)}
                aria-current={i === atual ? "step" : undefined}
                aria-label={`Questão ${i + 1}${x.resposta ? ", respondida" : ""}`}
                className={cx("size-9 rounded-lg text-sm font-semibold transition-colors", i === atual ? "bg-marinho-900 text-white" : x.resposta ? "bg-marinho-100 text-marinho-800" : "bg-slate-100 text-slate-500 hover:bg-slate-200")}
              >
                {i + 1}
              </button>
            ))}
          </nav>
        </Cartao>
      )}

      {!finalizada && q && (
        <Cartao className="p-4 sm:p-5" key={q.id}>
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-marinho-900">Questão {atual + 1}</span>
            {[q.banca, q.orgao, q.ano].filter(Boolean).map((t) => <Selo key={t}>{t}</Selo>)}
            {q.conteudo && <span>· {q.conteudo}</span>}
          </div>
          {q.textoRelacionado && <Html html={q.textoRelacionado} className="mb-4 rounded-lg bg-slate-50 p-4 text-sm" />}
          <Html html={q.enunciado} />
          <fieldset className="mt-5 space-y-2" disabled={salvando === q.id}>
            <legend className="sr-only">Alternativas</legend>
            {Object.entries(q.alternativas).map(([chave, texto]) => {
              const marcada = q.resposta === chave;
              return (
                <label key={chave} className={cx("flex cursor-pointer items-start gap-3 rounded-lg p-3 ring-1 transition-colors", marcada ? "bg-marinho-50 ring-2 ring-marinho-700" : "ring-slate-200 hover:bg-slate-50")}>
                  <input type="radio" name={`q-${q.id}`} value={chave} checked={marcada} onChange={() => responder(q, chave)} className="sr-only" />
                  <span className={cx("grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold uppercase", marcada ? "bg-marinho-900 text-white" : "bg-slate-100 text-slate-600")}>{q.tipo === "ce" ? (chave === "certo" ? "C" : "E") : chave}</span>
                  {q.tipo === "ce" ? <span className="pt-1 text-sm font-medium">{rotuloAlternativa(q.tipo, chave)}</span> : <Html html={texto} className="pt-0.5" />}
                </label>
              );
            })}
          </fieldset>
          <p className="mt-4 hidden text-[0.6875rem] text-slate-400 sm:block">Atalhos: {q.tipo === "ce" ? "C = certo, E = errado" : "A–E ou 1–5 para marcar"} · ← → para navegar · Enter para a próxima</p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <Botao variante="secundario" icone={ArrowLeft} onClick={() => setAtual((i) => Math.max(0, i - 1))} disabled={atual === 0}>Anterior</Botao>
            <button type="button" onClick={() => setReportar(q.id)} className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600"><Flag className="size-3.5" aria-hidden /> Reportar</button>
            {atual < av.questoes.length - 1 ? (
              <Botao onClick={() => setAtual((i) => i + 1)}>Próxima <ArrowRight className="size-4" aria-hidden /></Botao>
            ) : (
              <Botao variante="destaque" onClick={() => setConfirmar(true)}>Entregar</Botao>
            )}
          </div>
        </Cartao>
      )}

      {finalizada && (
        <section className="space-y-4" aria-label="Gabarito comentado">
          <h2 className="text-[0.9375rem] font-semibold text-marinho-900">Gabarito comentado</h2>
          {av.questoes.map((x, i) => (
            <Cartao key={x.id} className="p-4">
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-marinho-900">Questão {i + 1}</span>
                {x.acertou === true && <Selo tom="sucesso">Acertou</Selo>}
                {x.acertou === false && <Selo tom="perigo">{x.resposta ? "Errou" : "Em branco"}</Selo>}
                {[x.banca, x.ano].filter(Boolean).map((t) => <Selo key={t}>{t}</Selo>)}
              </div>
              {x.textoRelacionado && <Html html={x.textoRelacionado} className="mb-3 rounded-lg bg-slate-50 p-3 text-sm" />}
              <Html html={x.enunciado} />
              <ul className="mt-4 space-y-2">
                {Object.entries(x.alternativas).map(([chave, texto]) => {
                  const correta = x.respostaCorreta === chave;
                  const marcada = x.resposta === chave;
                  return (
                    <li key={chave} className={cx("flex items-start gap-3 rounded-lg p-3 ring-1", correta ? "bg-emerald-50 ring-emerald-300" : marcada ? "bg-red-50 ring-red-200" : "ring-slate-200")}>
                      <span className={cx("grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold uppercase", correta ? "bg-emerald-500 text-white" : marcada ? "bg-red-400 text-white" : "bg-slate-100 text-slate-600")}>{x.tipo === "ce" ? (chave === "certo" ? "C" : "E") : chave}</span>
                      {x.tipo === "ce" ? <span className="pt-1 text-sm">{rotuloAlternativa(x.tipo, chave)}</span> : <Html html={texto} className="pt-0.5 text-sm" />}
                    </li>
                  );
                })}
              </ul>
              {x.comentario && (
                <details className="mt-4 rounded-lg bg-marinho-50/60 p-3">
                  <summary className="cursor-pointer text-sm font-semibold text-marinho-800">Comentário do professor</summary>
                  <Html html={x.comentario} className="mt-2 text-sm" />
                </details>
              )}
              <button type="button" onClick={() => setReportar(x.id)} className="mt-3 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600"><Flag className="size-3.5" aria-hidden /> Reportar problema</button>
            </Cartao>
          ))}
        </section>
      )}

      <Modal
        aberto={confirmar}
        aoFechar={() => setConfirmar(false)}
        titulo="Entregar avaliação?"
        rodape={<><Botao variante="secundario" onClick={() => setConfirmar(false)}>Revisar</Botao><Botao variante="destaque" onClick={finalizar} carregando={finalizando}>Entregar agora</Botao></>}
      >
        <p className="text-sm text-slate-600">
          {respondidas < av.questoes.length
            ? `Você deixou ${av.questoes.length - respondidas} questão(ões) em branco — elas contam como erro.`
            : "Todas as questões foram respondidas."}{" "}
          Depois de entregar, não dá para mudar as respostas.
        </p>
      </Modal>
      <ModalReportar questaoId={reportar} aoFechar={() => setReportar(null)} />
    </div>
  );
};

export default Avaliacao;
