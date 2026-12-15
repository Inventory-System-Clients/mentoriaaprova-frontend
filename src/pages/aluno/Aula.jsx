import { useEffect, useRef, useState } from "react";
import { reagirMascote } from "../../components/mascote/eventos";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, FileText, MessageCircleQuestion, StickyNote, Trash2 } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { AreaTexto, BarraProgresso, Botao, Cartao, CabecalhoCartao, CarregandoPagina, ErroCarga, useAviso, cx, BotaoLink } from "../../components/ui";

// Player do YouTube (IFrame API). Importante: YouTube não é DRM. A marca
// d'água identifica o aluno em gravações de tela; a proteção real (Widevine/
// FairPlay) depende de migrar os vídeos para um provedor com DRM.

let apiYoutube = null;
const carregarApiYoutube = () => {
  if (apiYoutube) return apiYoutube;
  apiYoutube = new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const anterior = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { anterior?.(); resolve(window.YT); };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
  });
  return apiYoutube;
};

const ENVIO_SEGUNDOS = 15;

const PlayerYoutube = ({ aula, aoProgresso }) => {
  const alvo = useRef(null);
  const player = useRef(null);
  const acumulado = useRef(0);
  const [posMarca, setPosMarca] = useState(0);

  useEffect(() => {
    let ativo = true;
    let relogio;
    let ultimoTique = null;
    const enviar = () => {
      const p = player.current;
      if (!p?.getCurrentTime || acumulado.current < 1) return;
      const segundos = Math.round(acumulado.current);
      acumulado.current = 0;
      aoProgresso({ posicaoSegundos: Math.floor(p.getCurrentTime()), duracaoSegundos: Math.floor(p.getDuration() || 0), segundosAssistidos: segundos });
    };
    carregarApiYoutube().then((YT) => {
      if (!ativo || !alvo.current) return;
      player.current = new YT.Player(alvo.current, {
        host: "https://www.youtube-nocookie.com",
        videoId: aula.videoId,
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, start: aula.progresso.concluida ? 0 : Math.max(0, aula.progresso.posicaoSegundos - 3) },
        events: {
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.ENDED) enviar();
          },
        },
      });
      // Conta só o tempo em que o vídeo está de fato tocando.
      relogio = setInterval(() => {
        const p = player.current;
        const tocando = p?.getPlayerState?.() === 1;
        const agora = Date.now();
        if (tocando && ultimoTique) acumulado.current += ((agora - ultimoTique) / 1000) * (p.getPlaybackRate?.() || 1);
        ultimoTique = tocando ? agora : null;
        if (acumulado.current >= ENVIO_SEGUNDOS) enviar();
      }, 1000);
    });
    const marca = setInterval(() => setPosMarca((p) => (p + 1) % 4), 20_000);
    const aoSair = () => enviar();
    window.addEventListener("pagehide", aoSair);
    return () => {
      ativo = false;
      enviar();
      clearInterval(relogio);
      clearInterval(marca);
      window.removeEventListener("pagehide", aoSair);
      player.current?.destroy?.();
    };
  }, [aula.videoId, aula.progresso.posicaoSegundos, aula.progresso.concluida, aoProgresso]);

  const posicoes = ["left-3 top-3", "right-3 top-3", "right-3 bottom-12", "left-3 bottom-12"];
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black" onContextMenu={(e) => e.preventDefault()}>
      <div ref={alvo} className="absolute inset-0 size-full" />
      {aula.marcaDagua && (
        <span className={cx("pointer-events-none absolute select-none rounded bg-black/25 px-2 py-0.5 text-[0.6875rem] font-medium text-white/60 transition-all duration-1000", posicoes[posMarca])} aria-hidden>
          {aula.marcaDagua}
        </span>
      )}
    </div>
  );
};

const Anotacoes = ({ aulaId }) => {
  const avisar = useAviso();
  const { dados, recarregar } = useApi(`/aluno/aulas/${aulaId}/anotacoes`);
  const [texto, setTexto] = useState("");
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    setSalvando(true);
    try {
      await api.post(`/aluno/aulas/${aulaId}/anotacoes`, { texto });
      setTexto("");
      recarregar();
    } catch (e) {
      avisar(e.message, "erro");
    } finally {
      setSalvando(false);
    }
  };
  const excluir = async (id) => {
    await api.del(`/aluno/anotacoes/${id}`).catch((e) => avisar(e.message, "erro"));
    recarregar();
  };
  return (
    <Cartao>
      <CabecalhoCartao titulo="Meus resumos" icone={StickyNote} descricao="Só você vê. Resumos de verdade também valem pontos no ranking." />
      <div className="space-y-3 p-4">
        <AreaTexto rotulo="Resumo ou anotação" rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={5000} />
        <Botao tamanho="sm" onClick={salvar} carregando={salvando} disabled={!texto.trim()}>Salvar</Botao>
        {dados?.length > 0 && (
          <ul className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
            {dados.map((n) => (
              <li key={n.id} className="flex items-start gap-2 py-2">
                <p className="flex-1 whitespace-pre-wrap text-sm text-slate-700">{n.texto}</p>
                <button type="button" onClick={() => excluir(n.id)} className="rounded p-1 text-slate-300 hover:text-red-500" aria-label="Excluir anotação"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Cartao>
  );
};

// Dúvidas sobre a aula: o aluno pergunta, a equipe responde no painel.
const Duvidas = ({ aulaId }) => {
  const avisar = useAviso();
  const { dados, recarregar } = useApi(`/aluno/duvidas?aulaId=${aulaId}`);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const enviar = async () => {
    setEnviando(true);
    try {
      await api.post("/aluno/duvidas", { aulaId, texto });
      setTexto("");
      avisar("Dúvida enviada! A equipe vai responder e você recebe um aviso.");
      recarregar();
    } catch (e) {
      avisar(e.message, "erro");
    } finally {
      setEnviando(false);
    }
  };
  return (
    <Cartao>
      <CabecalhoCartao titulo="Tirar dúvida" icone={MessageCircleQuestion} descricao="A equipe responde aqui e te avisa." />
      <div className="space-y-3 p-4">
        <AreaTexto rotulo="Sua dúvida sobre esta aula" rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={3000} placeholder="Ex.: no minuto 12, por que a crase é obrigatória?" />
        <Botao tamanho="sm" onClick={enviar} carregando={enviando} disabled={texto.trim().length < 10}>Enviar dúvida</Botao>
        {dados?.length > 0 && (
          <ul className="space-y-3 border-t border-slate-100 pt-3">
            {dados.map((d) => (
              <li key={d.id} className="text-[0.8125rem]">
                <p className="whitespace-pre-wrap text-slate-800">{d.texto}</p>
                {d.resposta ? (
                  <div className="mt-1.5 rounded-lg bg-emerald-50/70 px-3 py-2 ring-1 ring-emerald-100">
                    <p className="text-[0.6875rem] font-medium text-emerald-700">Resposta da equipe{d.respondente ? ` · ${d.respondente.nome.split(" ")[0]}` : ""}</p>
                    <p className="mt-0.5 whitespace-pre-wrap text-slate-700">{d.resposta}</p>
                  </div>
                ) : (
                  <p className="mt-1 inline-flex items-center gap-1 text-[0.7188rem] text-slate-400"><Clock className="size-3" aria-hidden /> Aguardando resposta</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Cartao>
  );
};

const Aula = () => {
  const { id } = useParams();
  const navegar = useNavigate();
  const avisar = useAviso();
  const { dados: aula, erro, carregando, recarregar } = useApi(`/aluno/aulas/${id}`);
  const [progresso, setProgresso] = useState(null);
  const [concluindo, setConcluindo] = useState(false);

  useEffect(() => { if (aula) setProgresso(aula.progresso); }, [aula]);

  const aoProgresso = useRef(null);
  aoProgresso.current = async (dadosEnvio) => {
    try {
      const r = await api.post(`/aluno/aulas/${id}/progresso`, dadosEnvio);
      setProgresso((p) => ({ ...p, percentual: r.percentual, concluida: r.concluida }));
      if (r.concluiuAgora) {
        avisar("Aula concluída! +XP");
        reagirMascote("aula");
      }
      r.conquistas?.forEach((c) => avisar(`Nova conquista: ${c.titulo}`));
    } catch {
      /* progresso é melhor-esforço; a próxima janela reenvia */
    }
  };
  const [callbackEstavel] = useState(() => (d) => aoProgresso.current(d));

  const concluir = async () => {
    setConcluindo(true);
    try {
      await api.post(`/aluno/aulas/${id}/concluir`);
      setProgresso((p) => ({ ...p, concluida: true }));
      avisar("Aula marcada como concluída.");
      reagirMascote("aula");
    } catch (e) {
      avisar(e.message, "erro");
    } finally {
      setConcluindo(false);
    }
  };

  if (carregando && !aula) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => (window.history.state?.idx > 0 ? navegar(-1) : navegar("/aluno/aulas-gravadas"))} className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-marinho-800"><ArrowLeft className="size-4" aria-hidden /> Voltar</button>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {aula.videoId ? <PlayerYoutube key={aula.id} aula={aula} aoProgresso={callbackEstavel} /> : <Cartao className="p-8 text-center text-sm text-slate-500">Vídeo indisponível no momento.</Cartao>}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-ouro-600">{aula.recurso.titulo}</p>
              <h1 className="mt-1 text-[0.9375rem] font-semibold text-marinho-900">{aula.titulo}</h1>
            </div>
            {progresso?.concluida ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700"><CheckCircle2 className="size-4" aria-hidden /> Concluída</span>
            ) : (
              <Botao variante="secundario" icone={CheckCircle2} onClick={concluir} carregando={concluindo}>Marcar como concluída</Botao>
            )}
          </div>
          <BarraProgresso valor={progresso?.percentual || 0} tom={progresso?.concluida ? "sucesso" : "ouro"} fina rotulo="Quanto da aula você assistiu" />
          {aula.descricao && <p className="text-sm text-slate-600">{aula.descricao}</p>}
          <div className="flex justify-between gap-2">
            {aula.anterior ? <BotaoLink to={`/aluno/aulas/${aula.anterior.id}`} variante="secundario" icone={ArrowLeft}>Anterior</BotaoLink> : <span />}
            {aula.proxima && <BotaoLink to={`/aluno/aulas/${aula.proxima.id}`} className="gap-2">Próxima aula <ArrowRight className="size-4" aria-hidden /></BotaoLink>}
          </div>
        </div>

        <div className="space-y-4">
          {aula.lista.length > 1 && (
            <Cartao>
              <CabecalhoCartao titulo="Aulas deste módulo" />
              <ol className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                {aula.lista.map((a, i) => (
                  <li key={a.id}>
                    <Link to={`/aluno/aulas/${a.id}`} aria-current={a.id === aula.id ? "page" : undefined} className={cx("flex gap-3 px-4 py-2 text-sm hover:bg-slate-50", a.id === aula.id ? "bg-ouro-50 font-semibold text-marinho-900" : "text-slate-700")}>
                      <span className="w-5 shrink-0 text-slate-400">{i + 1}</span>{a.titulo}
                    </Link>
                  </li>
                ))}
              </ol>
            </Cartao>
          )}
          {aula.materiais.length > 0 && (
            <Cartao>
              <CabecalhoCartao titulo="Material complementar" icone={FileText} />
              <ul className="divide-y divide-slate-100">
                {aula.materiais.map((m) => (
                  <li key={m.url}><a href={m.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-marinho-700 hover:bg-slate-50"><FileText className="size-4 shrink-0" aria-hidden /> {m.titulo}</a></li>
                ))}
              </ul>
            </Cartao>
          )}
          <Duvidas aulaId={aula.id} />
          <Anotacoes aulaId={aula.id} />
        </div>
      </div>
    </div>
  );
};

export default Aula;
