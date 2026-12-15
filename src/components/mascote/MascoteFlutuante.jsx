import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Check, Flame, Shirt, X, Zap, AlertCircle } from "lucide-react";
import { useApi, invalidarCache } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { cx } from "../ui";
import { Aprovinho, HUMOR_ROTULO } from "./Aprovinho";
import { falaDaReacao, reagirMascote } from "./eventos";
import Vitrine from "./Vitrine";

// O mascote acompanha o aluno em todas as telas. Feliz, fica no canto
// direito, de pé; triste ou com saudade, espia de um canto diferente a cada
// tela e pede para o aluno voltar a estudar. Clicar abre o painel dele.

const CHAVE_OCULTO = "mascote:oculto";
const CHAVE_BALAO = "mascote:balao";
const hoje = () => new Date().toLocaleDateString("sv-SE");
const TRISTES = ["triste", "saudade", "preocupado"];

export const corEnergia = (e) => (e >= 70 ? "bg-emerald-500" : e >= 40 ? "bg-ouro-400" : e >= 20 ? "bg-amber-500" : "bg-red-500");

export const BarraEnergia = ({ energia, className }) => (
  <div className={cx("flex items-center gap-1.5", className)}>
    <Zap className={cx("size-3.5 shrink-0", energia >= 40 ? "fill-ouro-400 text-ouro-500" : "text-slate-400")} aria-hidden />
    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200" role="meter" aria-valuenow={energia} aria-valuemin={0} aria-valuemax={100} aria-label="Energia do Aprovinho">
      <div className={cx("h-full rounded-full transition-[width] duration-700", corEnergia(energia))} style={{ width: `${energia}%` }} />
    </div>
    <span className="w-8 text-right text-[0.6875rem] font-semibold tabular-nums text-slate-600">{energia}%</span>
  </div>
);

const Confete = () => (
  <div className="pointer-events-none absolute bottom-10 left-1/2" aria-hidden>
    {Array.from({ length: 18 }, (_, i) => {
      const ang = (i / 18) * Math.PI * 2;
      const dist = 60 + (i % 3) * 25;
      return (
        <span key={i} className="confete absolute block size-1.5 rounded-[1px]"
          style={{ background: ["#e0ad3f", "#14294d", "#10b981", "#f08a8a"][i % 4], "--cx": `${Math.cos(ang) * dist}px`, "--cy": `${Math.sin(ang) * dist - 40}px`, animationDelay: `${(i % 4) * 40}ms` }} />
      );
    })}
  </div>
);

const Painel = ({ m, fala, aoFechar, aoOcultar }) => (
  <div role="dialog" aria-label="Aprovinho" className="animate-balao w-[min(20rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl bg-white shadow-flutuante ring-1 ring-slate-200">
    <div className={cx("relative flex items-end gap-3 px-4 pb-3 pt-4", TRISTES.includes(m.humor) ? "bg-gradient-to-b from-slate-100 to-white" : "bg-gradient-to-b from-ouro-50 to-white")}>
      <Aprovinho humor={m.humor} tamanho={64} visual={m.visual} medalha={m.vitrine?.melhorMedalha} />
      <div className="min-w-0 flex-1 pb-1">
        <p className="text-[0.875rem] font-semibold text-marinho-900">Aprovinho <span className="text-[0.6875rem] font-medium text-slate-400">nível {m.nivel}</span></p>
        <p className="text-[0.75rem] text-slate-500">{HUMOR_ROTULO[m.humor]}</p>
        <BarraEnergia energia={m.energia} className="mt-1.5" />
      </div>
      <button type="button" onClick={aoFechar} className="absolute right-2 top-2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Fechar"><X className="size-4" /></button>
    </div>
    <div className="space-y-3 px-4 pb-4">
      <p className="rounded-lg bg-slate-50 px-3 py-2 text-[0.8125rem] leading-snug text-slate-700">{fala}</p>
      {m.motivos.length > 0 && (
        <ul className="space-y-1">
          {m.motivos.map((x) => (
            <li key={x.texto} className="flex items-center gap-2 text-[0.75rem] text-slate-600">
              {x.tom === "bom" ? <Check className="size-3.5 shrink-0 text-emerald-500" aria-hidden /> : <AlertCircle className="size-3.5 shrink-0 text-amber-500" aria-hidden />}
              {x.texto}
            </li>
          ))}
        </ul>
      )}
      {m.sinais.metaDiaria && (
        <div className="flex items-center gap-2 text-[0.75rem] text-slate-600">
          <Flame className={cx("size-3.5 shrink-0", m.sinais.metaDiaria.atingida ? "fill-orange-400 text-orange-500" : "text-slate-400")} aria-hidden />
          Meta do dia: {Math.min(m.sinais.metaDiaria.xpHoje, m.sinais.metaDiaria.xp)}/{m.sinais.metaDiaria.xp} XP
        </div>
      )}
      <Link to={m.acao.link} onClick={aoFechar} className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-ouro-400 text-[0.8125rem] font-semibold text-marinho-950 hover:bg-ouro-300">
        {m.acao.rotulo} <ArrowRight className="size-4" aria-hidden />
      </Link>
      {m.acao.detalhe && <p className="-mt-1.5 truncate text-center text-[0.6875rem] text-slate-400">{m.acao.detalhe}</p>}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
        <Vitrine vitrine={m.vitrine} />
        <Link to="/aluno/conquistas" onClick={aoFechar} className="ml-auto inline-flex items-center gap-1 text-[0.75rem] font-medium text-marinho-700 hover:text-marinho-900"><Shirt className="size-3.5" aria-hidden />Troféus e roupas</Link>
      </div>
      <button type="button" onClick={aoOcultar} className="block w-full text-center text-[0.6875rem] text-slate-400 hover:text-slate-600">Esconder o Aprovinho por hoje</button>
    </div>
  </div>
);

const MascoteFlutuante = ({ nome }) => {
  const { dados: m, recarregar } = useApi("/aluno/mascote", { frescorMs: 60_000 });
  const local = useLocation();
  const [aberto, setAberto] = useState(false);
  const [balao, setBalao] = useState(null);
  const [reacao, setReacao] = useState(null);
  const [oculto, setOculto] = useState(() => localStorage.getItem(CHAVE_OCULTO) === hoje());
  const [lado, setLado] = useState("direita");
  const paginas = useRef(0);
  const timer = useRef(null);
  const discreto = /\/aluno\/(avaliacoes|aulas)\//.test(local.pathname);
  // No início ele já aparece grande, no cartão do topo.
  const noInicio = local.pathname === "/aluno" || local.pathname === "/aluno/";

  const mostrarBalao = useCallback((texto, ms = 9000) => {
    clearTimeout(timer.current);
    setBalao(texto);
    timer.current = setTimeout(() => setBalao(null), ms);
  }, []);

  // A cada tela: triste muda de canto; de tempos em tempos ele puxa conversa.
  useEffect(() => {
    if (!m?.ativo || oculto || noInicio) return;
    paginas.current += 1;
    setAberto(false);
    const triste = TRISTES.includes(m.humor) && m.humor !== "preocupado";
    if (triste && !discreto) setLado(paginas.current % 2 ? "direita" : "esquerda");
    else setLado("direita");
    if (discreto) return;
    const ultima = Number(sessionStorage.getItem(CHAVE_BALAO) || 0);
    const intervalo = triste ? 45_000 : m.humor === "preocupado" ? 90_000 : 180_000;
    if (Date.now() - ultima > intervalo) {
      sessionStorage.setItem(CHAVE_BALAO, String(Date.now()));
      const t = setTimeout(() => mostrarBalao(m.falas[(paginas.current - 1) % m.falas.length]), 1200);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [local.pathname, m, oculto, discreto, noInicio, mostrarBalao]);

  // Reações a provas, aulas e conquistas (disparadas pelas telas).
  useEffect(() => {
    const ouvir = (e) => {
      const r = falaDaReacao(e.detail, nome);
      if (!r) return;
      setOculto(false);
      setAberto(false);
      setLado("direita");
      setReacao(r.reacao);
      mostrarBalao(r.texto, 8000);
      setTimeout(() => {
        setReacao(null);
        invalidarCache("/aluno/mascote");
        recarregar();
      }, 4500);
    };
    window.addEventListener("mascote:reagir", ouvir);
    return () => window.removeEventListener("mascote:reagir", ouvir);
  }, [nome, mostrarBalao, recarregar]);

  // Medalhas e troféus ganhos desde a última visita: comemora uma vez e marca como vistos.
  const novas = m?.vitrine?.totalNovas || 0;
  useEffect(() => {
    if (!m?.ativo || !novas) return undefined;
    const primeira = m.vitrine.novas[0];
    const titulo = `${primeira.titulo}${primeira.contexto ? ` (${primeira.contexto})` : ""}${novas > 1 ? ` e mais ${novas - 1}` : ""}`;
    const t = setTimeout(() => {
      reagirMascote("conquista", { titulo, especie: primeira.tipo });
      api.post("/aluno/conquistas/vistas").then(() => invalidarCache("/aluno/gamificacao")).catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
  }, [m?.ativo, novas, m?.vitrine]);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!m?.ativo || (noInicio && !reacao)) return null;

  if (oculto) {
    return (
      <button type="button" onClick={() => { localStorage.removeItem(CHAVE_OCULTO); setOculto(false); }}
        className="fixed bottom-24 right-0 z-30 rounded-l-lg bg-white py-1.5 pl-1.5 pr-1 shadow-flutuante ring-1 ring-slate-200 hover:pl-2.5 transition-[padding]" aria-label="Mostrar o Aprovinho">
        <Aprovinho humor={m.humor} tamanho={26} visual={m.visual} />
      </button>
    );
  }

  const espiando = !reacao && !aberto && ["triste", "saudade"].includes(m.humor) && !discreto;
  const esquerda = lado === "esquerda";
  const fala = balao || m.falas[0];

  return (
    <div className={cx("pointer-events-none fixed bottom-3 z-30 flex flex-col sm:bottom-5", esquerda ? "left-0 items-start sm:left-0" : "right-0 items-end", !espiando && (esquerda ? "pl-3 sm:pl-5" : "pr-3 sm:pr-5"))}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      {aberto && (
        <div className={cx("pointer-events-auto mb-2", espiando && (esquerda ? "ml-3" : "mr-3"))}>
          <Painel m={m} fala={fala} aoFechar={() => setAberto(false)} aoOcultar={() => { localStorage.setItem(CHAVE_OCULTO, hoje()); setOculto(true); setBalao(null); }} />
        </div>
      )}
      {!aberto && balao && (
        <div className={cx("animate-balao pointer-events-auto relative mb-1 max-w-[16rem] rounded-xl px-3 py-2 text-[0.8125rem] leading-snug shadow-flutuante ring-1 sm:max-w-[18rem]",
          TRISTES.includes(m.humor) && !reacao ? "bg-white text-slate-700 ring-slate-200" : "bg-marinho-900 text-white ring-marinho-900",
          esquerda ? "ml-3" : "mr-3")}>
          <button type="button" onClick={() => setAberto(true)} className="text-left">{balao}</button>
          <button type="button" onClick={() => setBalao(null)} className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-white text-slate-500 shadow ring-1 ring-slate-200 hover:text-slate-800" aria-label="Fechar mensagem"><X className="size-3" /></button>
          <span className={cx("absolute -bottom-1.5 size-3 rotate-45", esquerda ? "left-8" : "right-8", TRISTES.includes(m.humor) && !reacao ? "bg-white ring-1 ring-slate-200 [clip-path:polygon(100%_0,100%_100%,0_100%)]" : "bg-marinho-900")} aria-hidden />
        </div>
      )}
      <button key={`${lado}-${espiando}`} type="button" onClick={() => setAberto((a) => !a)}
        className={cx("pointer-events-auto relative transition-transform hover:scale-105 focus-visible:outline-offset-4", espiando && "mascote-espiar")}
        style={espiando ? { "--espiar-de": esquerda ? "-120%" : "120%", transform: undefined, marginLeft: esquerda ? "-14px" : undefined, marginRight: esquerda ? undefined : "-14px" } : undefined}
        aria-label={`Aprovinho está ${HUMOR_ROTULO[m.humor].toLowerCase()}. Abrir`} aria-expanded={aberto}>
        {reacao === "comemorar" && <Confete />}
        <span className={cx("block", espiando && (esquerda ? "rotate-[18deg]" : "-rotate-[18deg]"))}>
          <Aprovinho humor={m.humor} reacao={reacao} tamanho={discreto ? 44 : 64} className="sm:hidden" visual={m.visual} medalha={m.vitrine?.melhorMedalha} />
          <Aprovinho humor={m.humor} reacao={reacao} tamanho={discreto ? 52 : 82} className="hidden sm:block" visual={m.visual} medalha={m.vitrine?.melhorMedalha} />
        </span>
        {!discreto && !aberto && !espiando && m.vitrine?.destaques?.length > 0 && (
          <span className={cx("pointer-events-none absolute bottom-2 hidden sm:block", esquerda ? "-right-5" : "-left-5")} aria-hidden>
            <Vitrine vitrine={{ ...m.vitrine, destaques: m.vitrine.destaques.slice(0, 2), trofeus: 0, medalhas: 0 }} vertical semContagem />
          </span>
        )}
        {!discreto && !aberto && (
          <span className={cx("absolute -top-1 grid size-5 place-items-center rounded-full text-[0.625rem] font-bold text-white ring-2 ring-white", corEnergia(m.energia), esquerda ? "right-0" : "left-0")} aria-hidden>
            <Zap className="size-3 fill-white" />
          </span>
        )}
      </button>
    </div>
  );
};

export default MascoteFlutuante;
