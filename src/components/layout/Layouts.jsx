import { Suspense, useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Home, BookOpen, PlayCircle, BarChart3, Trophy, User, CreditCard, LogOut, LayoutDashboard, Users, AlertTriangle, GraduationCap,
  Settings, RefreshCw, ScrollText, Flag, Wallet, Menu, X, Eye, Search, PanelLeftClose, PanelLeftOpen,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { cx } from "../ui";
import { primeiroNome, PAPEL } from "../../utils/formato";
import { useCarregandoGlobal, prefetch } from "../../hooks/useApi";
import { precarregarArea, precarregarTela, ROTA_TELA } from "../../rotas";
import { PaletaComandos, useAtalhoPaleta } from "./PaletaComandos";

const MENU_ALUNO = [
  { to: "/aluno", icone: Home, rotulo: "Início", fim: true },
  { to: "/aluno/mentorias", icone: BookOpen, rotulo: "Mentorias" },
  { to: "/aluno/aulas-gravadas", icone: PlayCircle, rotulo: "Aulas" },
  { to: "/aluno/desempenho", icone: BarChart3, rotulo: "Desempenho" },
  { to: "/aluno/conquistas", icone: Trophy, rotulo: "Conquistas" },
  { to: "/aluno/assinatura", icone: CreditCard, rotulo: "Assinatura" },
  { to: "/aluno/perfil", icone: User, rotulo: "Perfil" },
];

const MENU_ADMIN = [
  { secao: "Operação", itens: [
    { to: "/admin", icone: LayoutDashboard, rotulo: "Painel", fim: true },
    { to: "/admin/risco", icone: AlertTriangle, rotulo: "Alunos em risco" },
    { to: "/admin/alunos", icone: Users, rotulo: "Alunos" },
  ] },
  { secao: "Conteúdo", itens: [
    { to: "/admin/mentorias", icone: GraduationCap, rotulo: "Mentorias e regras" },
    { to: "/admin/reportes", icone: Flag, rotulo: "Questões reportadas" },
  ] },
  { secao: "Gestão", itens: [
    { to: "/admin/financeiro", icone: Wallet, rotulo: "Financeiro" },
    { to: "/admin/configuracoes", icone: Settings, rotulo: "Configurações" },
    { to: "/admin/sistema-antigo", icone: RefreshCw, rotulo: "Sistema antigo" },
    { to: "/admin/auditoria", icone: ScrollText, rotulo: "Auditoria" },
  ] },
];

// Pré-carrega código e dados da aba ao apontar para o link.
const aoApontar = (to) => () => {
  const [tela, dados] = ROTA_TELA[to] || [];
  precarregarTela(tela);
  if (dados) prefetch(dados);
};

// Barra fina no topo enquanto há requisição em andamento (no lugar de esqueletos piscando).
const BarraProgresso = () => {
  const carregando = useCarregandoGlobal();
  return (
    <div className={cx("pointer-events-none fixed inset-x-0 top-0 z-[70] h-0.5 overflow-hidden transition-opacity duration-300", carregando ? "opacity-100" : "opacity-0")} aria-hidden>
      <div className="h-full w-1/3 animate-barra bg-ouro-400" />
    </div>
  );
};

const CarregandoAba = () => <div className="h-40" aria-busy="true" />;

const ItemMenu = ({ to, icone: Icone, rotulo, fim, compacto, aoClicar }) => (
  <NavLink
    to={to}
    end={fim}
    onClick={aoClicar}
    onMouseEnter={aoApontar(to)}
    onFocus={aoApontar(to)}
    title={compacto ? rotulo : undefined}
    className={({ isActive }) =>
      cx(
        "group flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium transition-colors",
        compacto && "justify-center px-0",
        isActive ? "bg-white/10 text-white" : "text-marinho-100/75 hover:bg-white/5 hover:text-white",
      )
    }
  >
    {({ isActive }) => (
      <>
        <Icone className={cx("size-4 shrink-0", isActive ? "text-ouro-300" : "text-marinho-200/70 group-hover:text-marinho-100")} aria-hidden />
        {!compacto && <span className="truncate">{rotulo}</span>}
      </>
    )}
  </NavLink>
);

const Usuario = ({ compacto }) => {
  const { usuario, sair } = useAuth();
  const navegar = useNavigate();
  return (
    <div className={cx("flex items-center gap-2.5 border-t border-white/10 p-2.5", compacto && "flex-col")}>
      <div className="grid size-7 shrink-0 place-items-center rounded-md bg-ouro-400 text-xs font-bold text-marinho-950" title={usuario?.nome}>{primeiroNome(usuario?.nome)[0]}</div>
      {!compacto && (
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[13px] font-medium text-white">{primeiroNome(usuario?.nome)}</p>
          <p className="truncate text-[11px] text-marinho-200">{PAPEL[usuario?.papel]}</p>
        </div>
      )}
      <button type="button" onClick={() => { sair(); navegar("/login"); }} className="rounded p-1.5 text-marinho-200 hover:bg-white/10 hover:text-white" aria-label="Sair" title="Sair">
        <LogOut className="size-3.5" />
      </button>
    </div>
  );
};

// Estrutura comum: barra lateral (recolhível), topo com busca e área de conteúdo.
const Estrutura = ({ menu, itensPaleta, buscaAlunos, larguraConteudo, inferior }) => {
  const { ehEquipe } = useAuth();
  const local = useLocation();
  const [compacto, setCompacto] = useState(() => localStorage.getItem("ma_menu_compacto") === "1");
  const [gaveta, setGaveta] = useState(false);
  const [paleta, setPaleta] = useState(false);
  const abrirPaleta = useCallback(() => setPaleta(true), []);
  useAtalhoPaleta(abrirPaleta);

  useEffect(() => { precarregarArea(ehEquipe); }, [ehEquipe]);
  useEffect(() => { setGaveta(false); window.scrollTo(0, 0); }, [local.pathname]);
  const alternar = () => setCompacto((c) => { localStorage.setItem("ma_menu_compacto", c ? "0" : "1"); return !c; });

  const navegacao = (c) => (
    <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-3" aria-label="Menu principal">
      {menu.map((g) => (
        <div key={g.secao || "principal"} className="space-y-0.5">
          {g.secao && !c && <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-marinho-300/70">{g.secao}</p>}
          {g.itens.map((m) => <ItemMenu key={m.to} {...m} compacto={c} />)}
        </div>
      ))}
    </nav>
  );

  const marca = (c) => (
    <Link to="/" className="flex h-12 items-center gap-2 px-3.5" aria-label="Mentoria Aprova — início">
      <img src="/icone.png" alt="" width="26" height="26" className="size-[26px] shrink-0 rounded bg-white p-0.5" />
      {!c && <span className="text-[13px] font-semibold tracking-wide text-white">Mentoria <span className="text-ouro-300">Aprova</span></span>}
    </Link>
  );

  return (
    <div className={cx("min-h-dvh transition-[padding] duration-200", compacto ? "lg:pl-14" : "lg:pl-56")}>
      <BarraProgresso />
      <aside className={cx("fixed inset-y-0 left-0 z-30 hidden flex-col bg-marinho-900 transition-[width] duration-200 lg:flex", compacto ? "w-14" : "w-56")}>
        {marca(compacto)}
        {navegacao(compacto)}
        <button type="button" onClick={alternar} className="mx-2 mb-1 flex h-8 items-center justify-center gap-2 rounded-md text-[12px] text-marinho-200 hover:bg-white/5 hover:text-white" aria-label={compacto ? "Expandir menu" : "Recolher menu"}>
          {compacto ? <PanelLeftOpen className="size-4" /> : <><PanelLeftClose className="size-4" /> Recolher</>}
        </button>
        <Usuario compacto={compacto} />
      </aside>

      {gaveta && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-marinho-950/50" onClick={() => setGaveta(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 flex w-64 animate-surgir flex-col bg-marinho-900">
            <div className="flex items-center justify-between pr-2">{marca(false)}<button type="button" onClick={() => setGaveta(false)} className="p-1.5 text-white" aria-label="Fechar menu"><X className="size-4" /></button></div>
            {navegacao(false)}
            <Usuario />
          </aside>
        </div>
      )}

      <header className="sticky top-0 z-20 flex h-12 items-center gap-2 border-b border-slate-200/80 bg-[#f6f7f9]/85 px-3 backdrop-blur sm:px-5">
        <button type="button" onClick={() => setGaveta(true)} className={cx("rounded p-1.5 text-marinho-900 lg:hidden", inferior && "hidden")} aria-label="Abrir menu"><Menu className="size-4" /></button>
        {inferior && <img src="/icone.png" alt="Mentoria Aprova" width="24" height="24" className="size-6 rounded lg:hidden" />}
        <button type="button" onClick={abrirPaleta} className="ml-auto flex h-8 w-full max-w-xs items-center gap-2 rounded-md bg-white px-2.5 text-[13px] text-slate-400 ring-1 ring-slate-200 hover:ring-slate-300 lg:ml-0">
          <Search className="size-3.5" aria-hidden />
          <span className="flex-1 truncate text-left">{buscaAlunos ? "Buscar aluno ou tela…" : "Ir para…"}</span>
          <kbd className="hidden rounded border border-slate-200 px-1 text-[10px] sm:inline">Ctrl K</kbd>
        </button>
      </header>

      <main className={cx("mx-auto w-full px-3 py-5 sm:px-5", larguraConteudo, inferior && "pb-20 lg:pb-6")}>
        <Suspense fallback={<CarregandoAba />}>
          <div key={local.pathname} className="animate-surgir">
            <Outlet />
          </div>
        </Suspense>
      </main>

      {inferior && (
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Navegação principal">
          {inferior.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.fim} className={({ isActive }) => cx("flex flex-col items-center gap-0.5 py-1.5 text-[10.5px] font-medium", isActive ? "text-marinho-900" : "text-slate-400")}>
              {({ isActive }) => (
                <>
                  <m.icone className={cx("size-[18px]", isActive && "text-ouro-500")} aria-hidden />
                  {m.rotulo}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      )}

      <PaletaComandos aberta={paleta} aoFechar={() => setPaleta(false)} itens={itensPaleta} buscaAlunos={buscaAlunos} />
    </div>
  );
};

const paraPaleta = (lista, grupo) => lista.map((m) => ({ rotulo: m.rotulo, icone: m.icone, para: m.to, grupo }));

export const LayoutAluno = () => {
  const { ehEquipe } = useAuth();
  const menu = [{ itens: MENU_ALUNO }, ...(ehEquipe ? [{ secao: "Equipe", itens: [{ to: "/admin", icone: LayoutDashboard, rotulo: "Painel da equipe" }] }] : [])];
  return <Estrutura menu={menu} itensPaleta={paraPaleta(MENU_ALUNO, "Telas")} larguraConteudo="max-w-5xl" inferior={MENU_ALUNO.slice(0, 5)} />;
};

export const LayoutAdmin = () => {
  const menu = [...MENU_ADMIN, { secao: "Aluno", itens: [{ to: "/aluno", icone: Eye, rotulo: "Ver como aluno" }] }];
  const itens = [...MENU_ADMIN.flatMap((g) => paraPaleta(g.itens, "Telas")), { rotulo: "Ver como aluno", icone: Eye, para: "/aluno", grupo: "Telas" }];
  return <Estrutura menu={menu} itensPaleta={itens} buscaAlunos larguraConteudo="max-w-7xl" />;
};
