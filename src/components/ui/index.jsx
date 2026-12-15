import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, Info, Loader2, X } from "lucide-react";

const cx = (...c) => c.filter(Boolean).join(" ");

// ------------------------------------------------------------------ botões
const VARIANTES = {
  primario: "bg-marinho-900 text-white hover:bg-marinho-800 disabled:bg-marinho-300",
  destaque: "bg-ouro-400 text-marinho-950 hover:bg-ouro-300 disabled:bg-ouro-100 disabled:text-ouro-600",
  secundario: "bg-white text-marinho-900 ring-1 ring-inset ring-slate-200 hover:bg-slate-50 hover:ring-slate-300 disabled:text-slate-400",
  fantasma: "text-marinho-800 hover:bg-marinho-50 disabled:text-slate-400",
  perigo: "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300",
};
const TAMANHOS = { sm: "h-7 px-2.5 text-[0.8125rem] gap-1.5", md: "h-9 px-3.5 text-[0.8125rem] gap-2", lg: "h-11 px-5 text-sm gap-2" };

export const Botao = ({ variante = "primario", tamanho = "md", carregando, icone: Icone, className, children, disabled, ...props }) => (
  <button
    type="button"
    {...props}
    disabled={disabled || carregando}
    className={cx(
      "inline-flex items-center justify-center rounded-md font-medium transition-[background-color,transform] active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100",
      VARIANTES[variante],
      TAMANHOS[tamanho],
      className,
    )}
  >
    {carregando ? <Loader2 className="size-4 animate-spin" aria-hidden /> : Icone ? <Icone className="size-4" aria-hidden /> : null}
    {children}
  </button>
);

// Link com a mesma aparência do Botao (evita <a><button> aninhados).
export const BotaoLink = ({ to, variante = "primario", tamanho = "md", icone: Icone, className, children, ...props }) => (
  <Link to={to} {...props} className={cx("inline-flex items-center justify-center rounded-md font-medium transition-[background-color,transform] active:scale-[0.98]", VARIANTES[variante], TAMANHOS[tamanho], className)}>
    {Icone ? <Icone className="size-4" aria-hidden /> : null}
    {children}
  </Link>
);

// ------------------------------------------------------------------ superfícies
// Fundo branco por padrão; se a className já traz um fundo (bg-...), ele vale.
export const Cartao = ({ className, children, as: Tag = "section", ...props }) => (
  <Tag {...props} className={cx("rounded-card ring-1 ring-slate-200", !/(^|\s)bg-/.test(className || "") && "bg-white", className)}>
    {children}
  </Tag>
);

export const CabecalhoCartao = ({ titulo, descricao, acao, icone: Icone }) => (
  <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5">
    <div className="flex min-w-0 items-start gap-3">
      {Icone && <Icone className="size-4 shrink-0 text-slate-400" aria-hidden />}
      <div className="min-w-0">
        <h2 className="text-[0.8125rem] font-semibold text-marinho-900">{titulo}</h2>
        {descricao && <p className="text-xs text-slate-500">{descricao}</p>}
      </div>
    </div>
    {acao && <div className="shrink-0 whitespace-nowrap">{acao}</div>}
  </div>
);

export const CabecalhoPagina = ({ titulo, descricao, acoes, voltar }) => (
  <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div className="min-w-0">
      {voltar}
      <h1 className="text-xl font-semibold tracking-tight text-marinho-900">{titulo}</h1>
      {descricao && <p className="mt-0.5 max-w-2xl text-[0.8125rem] text-slate-500">{descricao}</p>}
    </div>
    {acoes && <div className="flex flex-wrap gap-2">{acoes}</div>}
  </header>
);

const SELOS = {
  neutro: "bg-slate-100 text-slate-700",
  sucesso: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  alerta: "bg-amber-50 text-amber-800 ring-amber-600/20",
  perigo: "bg-red-50 text-red-700 ring-red-600/20",
  info: "bg-marinho-50 text-marinho-700 ring-marinho-600/20",
  ouro: "bg-ouro-50 text-ouro-700 ring-ouro-500/30",
};
export const Selo = ({ tom = "neutro", children, className }) => (
  <span className={cx("inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[0.6875rem] font-medium ring-1 ring-inset ring-transparent", SELOS[tom], className)}>{children}</span>
);

// ------------------------------------------------------------------ progresso
export const BarraProgresso = ({ valor = 0, tom = "marinho", rotulo, className, fina }) => {
  const v = Math.max(0, Math.min(100, Math.round(valor)));
  const cor = { marinho: "bg-marinho-800", ouro: "bg-ouro-400", sucesso: "bg-emerald-500", perigo: "bg-red-500" }[tom];
  return (
    <div className={className}>
      <div className={cx("w-full overflow-hidden rounded-full bg-slate-100", fina ? "h-1.5" : "h-2.5")} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={rotulo || "Progresso"}>
        <div className={cx("h-full rounded-full transition-[width] duration-500", cor)} style={{ width: `${v}%` }} />
      </div>
    </div>
  );
};

export const AnelProgresso = ({ valor = 0, tamanho = 64, espessura = 6, children, tom = "#d6a640" }) => {
  const r = (tamanho - espessura) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, valor));
  return (
    <div className="relative inline-grid place-items-center" style={{ width: tamanho, height: tamanho }}>
      <svg width={tamanho} height={tamanho} className="-rotate-90" aria-hidden>
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={espessura} />
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r} fill="none" stroke={tom} strokeWidth={espessura} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * v) / 100} className="transition-[stroke-dashoffset] duration-700" />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
};

// ------------------------------------------------------------------ formulários
const classeCampo = "block w-full rounded-md border-0 bg-white px-2.5 py-1.5 text-[0.8125rem] text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-marinho-600 disabled:bg-slate-50 disabled:text-slate-500";

const Rotulado = ({ id, rotulo, ajuda, erro, children, className }) => (
  <div className={className}>
    {rotulo && <label htmlFor={id} className="mb-1 block text-xs font-medium text-slate-600">{rotulo}</label>}
    {children}
    {erro ? <p className="mt-1 text-xs text-red-600" role="alert">{erro}</p> : ajuda ? <p className="mt-1 text-xs text-slate-500">{ajuda}</p> : null}
  </div>
);

export const Campo = ({ rotulo, ajuda, erro, className, ...props }) => {
  const id = useId();
  return (
    <Rotulado id={id} rotulo={rotulo} ajuda={ajuda} erro={erro} className={className}>
      <input id={id} {...props} aria-invalid={Boolean(erro)} className={cx(classeCampo, erro && "ring-red-400")} />
    </Rotulado>
  );
};

export const AreaTexto = ({ rotulo, ajuda, erro, className, ...props }) => {
  const id = useId();
  return (
    <Rotulado id={id} rotulo={rotulo} ajuda={ajuda} erro={erro} className={className}>
      <textarea id={id} rows={4} {...props} className={cx(classeCampo, "resize-y")} />
    </Rotulado>
  );
};

export const Selecao = ({ rotulo, ajuda, erro, className, children, ...props }) => {
  const id = useId();
  return (
    <Rotulado id={id} rotulo={rotulo} ajuda={ajuda} erro={erro} className={className}>
      <select id={id} {...props} className={cx(classeCampo, "pr-8")}>{children}</select>
    </Rotulado>
  );
};

export const Alternador = ({ rotulo, descricao, marcado, onChange, disabled }) => {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <div>
        <label htmlFor={id} className="text-sm font-medium text-slate-800">{rotulo}</label>
        {descricao && <p className="text-xs text-slate-500">{descricao}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={marcado}
        disabled={disabled}
        onClick={() => onChange(!marcado)}
        className={cx("relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50", marcado ? "bg-marinho-800" : "bg-slate-300")}
      >
        <span className={cx("absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform", marcado ? "translate-x-5.5" : "translate-x-0.5")} />
      </button>
    </div>
  );
};

// ------------------------------------------------------------------ modal
export const Modal = ({ aberto, aoFechar, titulo, children, rodape, largura = "max-w-lg" }) => {
  const ref = useRef(null);
  // aoFechar costuma vir como função nova a cada render: guardada em ref para o
  // efeito rodar só ao abrir/fechar (senão o foco pulava a cada tecla digitada).
  const fechar = useRef(aoFechar);
  fechar.current = aoFechar;
  useEffect(() => {
    if (!aberto) return undefined;
    const anterior = document.activeElement;
    const primeiro = ref.current?.querySelector("input:not([type=hidden]), select, textarea") || ref.current?.querySelector("button");
    primeiro?.focus();
    const tecla = (e) => e.key === "Escape" && fechar.current?.();
    document.addEventListener("keydown", tecla);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tecla);
      document.body.style.overflow = "";
      anterior?.focus?.();
    };
  }, [aberto]);
  if (!aberto) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-marinho-950/50 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={titulo} className={cx("w-full animate-surgir rounded-t-xl bg-white shadow-flutuante sm:rounded-xl", largura)}>
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-marinho-900">{titulo}</h2>
          <button type="button" onClick={aoFechar} className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Fechar"><X className="size-5" /></button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-4 py-4">{children}</div>
        {rodape && <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-2.5">{rodape}</div>}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ estados
export const Esqueleto = ({ className }) => <div className={cx("animate-pulse rounded-lg bg-slate-200/70", className)} aria-hidden />;

export const CarregandoPagina = () => (
  <div className="space-y-4" aria-busy="true" aria-label="Carregando">
    <Esqueleto className="h-8 w-64" />
    <div className="grid gap-4 sm:grid-cols-3"><Esqueleto className="h-28" /><Esqueleto className="h-28" /><Esqueleto className="h-28" /></div>
    <Esqueleto className="h-64" />
  </div>
);

export const Vazio = ({ icone: Icone = Info, titulo, descricao, acao }) => (
  <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
    <div className="mb-2 grid size-9 place-items-center rounded-md bg-slate-100"><Icone className="size-4 text-slate-500" aria-hidden /></div>
    <p className="font-semibold text-marinho-900">{titulo}</p>
    {descricao && <p className="mt-1 max-w-sm text-sm text-slate-500">{descricao}</p>}
    {acao && <div className="mt-4">{acao}</div>}
  </div>
);

export const ErroCarga = ({ erro, tentarDeNovo }) => (
  <Cartao className="p-2">
    <Vazio icone={AlertCircle} titulo="Não foi possível carregar" descricao={erro?.message} acao={tentarDeNovo && <Botao variante="secundario" onClick={tentarDeNovo}>Tentar de novo</Botao>} />
  </Cartao>
);

export const Indicador = ({ rotulo, valor, detalhe, icone: Icone, tom = "marinho" }) => (
  <Cartao className="p-3.5">
    <div className="flex items-center justify-between">
      <p className="text-xs font-medium text-slate-500">{rotulo}</p>
      {Icone && <Icone className={cx("size-5", tom === "ouro" ? "text-ouro-500" : tom === "perigo" ? "text-red-500" : "text-marinho-400")} aria-hidden />}
    </div>
    <p className="mt-1 text-xl font-semibold tracking-tight text-marinho-900">{valor}</p>
    {detalhe && <p className="mt-1 text-xs text-slate-500">{detalhe}</p>}
  </Cartao>
);

// ------------------------------------------------------------------ navegação interna
// Abas sublinhadas: [{ valor, rotulo, contagem? }]. Rolam na horizontal no celular.
export const Abas = ({ abas, valor, onChange, className }) => (
  <div className={cx("-mx-3 overflow-x-auto px-3 sm:mx-0 sm:px-0", className)}>
    <div className="flex min-w-max gap-4 border-b border-slate-200" role="tablist">
      {abas.map((a) => (
        <button key={a.valor} type="button" role="tab" aria-selected={valor === a.valor} onClick={() => onChange(a.valor)}
          className={cx("relative -mb-px flex items-center gap-1.5 border-b-2 py-2 text-[0.8125rem] font-medium transition-colors",
            valor === a.valor ? "border-marinho-900 text-marinho-900" : "border-transparent text-slate-500 hover:text-slate-800")}>
          {a.rotulo}
          {a.contagem !== undefined && <span className={cx("rounded px-1 text-[0.6562rem] tabular-nums", valor === a.valor ? "bg-marinho-900 text-white" : "bg-slate-200/70 text-slate-600")}>{a.contagem}</span>}
        </button>
      ))}
    </div>
  </div>
);

// Filtro em pílulas (segmentado): [{ valor, rotulo, contagem? }].
export const Segmentos = ({ opcoes, valor, onChange, className, rotulo }) => (
  <div className={cx("inline-flex max-w-full gap-0.5 overflow-x-auto rounded-md bg-slate-200/60 p-0.5", className)} role="radiogroup" aria-label={rotulo}>
    {opcoes.map((o) => (
      <button key={o.valor} type="button" role="radio" aria-checked={valor === o.valor} onClick={() => onChange(o.valor)}
        className={cx("flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[0.3125rem] px-2.5 py-1 text-[0.7812rem] font-medium transition-colors",
          valor === o.valor ? "bg-white text-marinho-900 shadow-sm" : "text-slate-600 hover:text-slate-900")}>
        {o.rotulo}
        {o.contagem !== undefined && <span className="text-[0.6875rem] text-slate-400 tabular-nums">{o.contagem}</span>}
      </button>
    ))}
  </div>
);

// Lista de pares rótulo/valor compacta.
export const ListaDados = ({ itens, className }) => (
  <dl className={cx("divide-y divide-slate-100", className)}>
    {itens.filter(Boolean).map(([rotulo, valor]) => (
      <div key={rotulo} className="flex items-baseline justify-between gap-3 py-1.5 text-[0.8125rem]">
        <dt className="shrink-0 text-slate-500">{rotulo}</dt>
        <dd className="min-w-0 truncate text-right text-slate-800">{valor ?? "—"}</dd>
      </div>
    ))}
  </dl>
);

// Número grande com rótulo, sem cartão (para faixas de indicadores).
export const Numero = ({ rotulo, valor, detalhe, tom, className }) => (
  <div className={cx("min-w-0", className)}>
    <p className="truncate text-[0.7188rem] text-slate-500">{rotulo}</p>
    <p className={cx("text-lg font-semibold tracking-tight", tom === "perigo" ? "text-red-600" : tom === "sucesso" ? "text-emerald-600" : tom === "ouro" ? "text-ouro-600" : "text-marinho-900")}>{valor}</p>
    {detalhe && <p className="truncate text-[0.6875rem] text-slate-400">{detalhe}</p>}
  </div>
);

// Faixa de indicadores separados por divisórias.
export const FaixaNumeros = ({ children, className }) => (
  <Cartao className={cx("grid grid-cols-2 divide-slate-100 sm:flex sm:divide-x [&>*]:px-4 [&>*]:py-3 sm:[&>*]:flex-1", className)}>{children}</Cartao>
);

export const Iniciais = ({ nome, className }) => {
  const partes = String(nome || "?").trim().split(/\s+/);
  const ini = (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
  let h = 0;
  for (const ch of String(nome)) h = (h * 31 + ch.charCodeAt(0)) % 5;
  const cores = ["bg-marinho-100 text-marinho-800", "bg-ouro-100 text-ouro-700", "bg-emerald-100 text-emerald-800", "bg-sky-100 text-sky-800", "bg-rose-100 text-rose-800"];
  return <span className={cx("grid shrink-0 place-items-center rounded-full font-semibold", cores[h], className || "size-8 text-[0.6875rem]")} aria-hidden>{ini}</span>;
};

// Vídeo do YouTube incorporado (domínio sem cookies, sem sugestões de outros canais).
export const VideoYoutube = ({ id, titulo = "Vídeo", className }) => (
  <div className={cx("aspect-video overflow-hidden rounded-lg bg-marinho-950", className)}>
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1`}
      title={titulo}
      className="size-full"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      loading="lazy"
    />
  </div>
);

// Link de WhatsApp com mensagem pronta.
export const linkWhatsApp = (fone, mensagem) => {
  const d = String(fone || "").replace(/\D/g, "");
  if (!d) return null;
  return `https://wa.me/${d.length <= 11 ? `55${d}` : d}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;
};

// ------------------------------------------------------------------ avisos (toasts)
const AvisoContext = createContext(() => {});
export const useAviso = () => useContext(AvisoContext);

export const AvisoProvider = ({ children }) => {
  const [avisos, setAvisos] = useState([]);
  const avisar = useCallback((mensagem, tipo = "sucesso") => {
    const id = Math.random().toString(36).slice(2);
    setAvisos((a) => [...a, { id, mensagem, tipo }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), tipo === "erro" ? 6000 : 3500);
  }, []);
  return (
    <AvisoContext.Provider value={avisar}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6" aria-live="polite">
        {avisos.map((a) => (
          <div key={a.id} className={cx("pointer-events-auto flex max-w-md animate-surgir items-start gap-2 rounded-xl px-4 py-3 text-sm shadow-lg ring-1", a.tipo === "erro" ? "bg-red-50 text-red-800 ring-red-200" : "bg-marinho-900 text-white ring-marinho-800")}>
            {a.tipo === "erro" ? <AlertCircle className="mt-0.5 size-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ouro-300" />}
            <span>{a.mensagem}</span>
          </div>
        ))}
      </div>
    </AvisoContext.Provider>
  );
};

export { cx };
