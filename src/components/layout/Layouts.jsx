import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Home, BookOpen, PlayCircle, BarChart3, Trophy, User, CreditCard, LogOut, LayoutDashboard, Users, AlertTriangle, GraduationCap,
  Settings, RefreshCw, ScrollText, Flag, Wallet, Menu, X, Eye, Search, ChevronDown, Bell, MessageCircleQuestion, MessageCircle,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { cx } from "../ui";
import { primeiroNome, relativo, PAPEL } from "../../utils/formato";
import { useApi, useCarregandoGlobal, prefetch } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { precarregarArea, precarregarTela, ROTA_TELA } from "../../rotas";
import { PaletaComandos, useAtalhoPaleta } from "./PaletaComandos";
import MascoteFlutuante from "../mascote/MascoteFlutuante";

// `topo`: aparece direto no header em telas largas. Todo o resto fica no menu.
const MENU_ALUNO = [
  { itens: [
    { to: "/aluno", icone: Home, rotulo: "Início", desc: "Plano de hoje e sequência", fim: true, topo: true },
    { to: "/aluno/mentorias", icone: BookOpen, rotulo: "Mentorias", desc: "Trilhas, metas e provas", topo: true },
    { to: "/aluno/aulas-gravadas", icone: PlayCircle, rotulo: "Aulas", desc: "Biblioteca de aulas gravadas", topo: true },
    { to: "/aluno/desempenho", icone: BarChart3, rotulo: "Desempenho", desc: "Notas e pontos fracos", topo: true },
    { to: "/aluno/conquistas", icone: Trophy, rotulo: "Conquistas", desc: "XP, medalhas e ranking", topo: true },
  ] },
  { secao: "Conta", itens: [
    { to: "/aluno/assinatura", icone: CreditCard, rotulo: "Assinatura", desc: "Plano e pagamentos" },
    { to: "/aluno/perfil", icone: User, rotulo: "Perfil", desc: "Dados, senha e privacidade" },
  ] },
];

const MENU_ADMIN = [
  { secao: "Operação", itens: [
    { to: "/admin", icone: LayoutDashboard, rotulo: "Painel", desc: "Visão geral do dia", fim: true, topo: true },
    { to: "/admin/risco", icone: AlertTriangle, rotulo: "Em risco", desc: "Quem precisa de contato", topo: true },
    { to: "/admin/alunos", icone: Users, rotulo: "Alunos", desc: "Cadastro, progresso e liberações", topo: true },
    { to: "/admin/duvidas", icone: MessageCircleQuestion, rotulo: "Dúvidas", desc: "Perguntas dos alunos nas aulas" },
    { to: "/admin/whatsapp", icone: MessageCircle, rotulo: "WhatsApp", desc: "Mensagens do Aprovinho" },
  ] },
  { secao: "Conteúdo", itens: [
    { to: "/admin/mentorias", icone: GraduationCap, rotulo: "Mentorias", desc: "Estrutura e regras de liberação", topo: true },
    { to: "/admin/reportes", icone: Flag, rotulo: "Reportes", desc: "Questões com problema" },
  ] },
  { secao: "Gestão", itens: [
    { to: "/admin/financeiro", icone: Wallet, rotulo: "Financeiro", desc: "Planos, assinaturas e receita", topo: true },
    { to: "/admin/configuracoes", icone: Settings, rotulo: "Configurações", desc: "Regras da plataforma" },
    { to: "/admin/sistema-antigo", icone: RefreshCw, rotulo: "Sistema antigo", desc: "Sincronização com o WordPress" },
    { to: "/admin/auditoria", icone: ScrollText, rotulo: "Auditoria", desc: "Quem fez o quê" },
  ] },
];

// Pré-carrega código e dados da aba ao apontar para o link.
const aoApontar = (to) => () => {
  const [tela, dados] = ROTA_TELA[to] || [];
  precarregarTela(tela);
  if (dados) prefetch(dados);
};

// Barra fina no topo enquanto há requisição em andamento (no lugar de esqueletos piscando).
const BarraCarregando = () => {
  const carregando = useCarregandoGlobal();
  return (
    <div className={cx("pointer-events-none fixed inset-x-0 top-0 z-[70] h-0.5 overflow-hidden transition-opacity duration-300", carregando ? "opacity-100" : "opacity-0")} aria-hidden>
      <div className="h-full w-1/3 animate-barra bg-ouro-400" />
    </div>
  );
};

const Avatar = ({ nome, className }) => (
  <span className={cx("grid shrink-0 place-items-center rounded-full bg-ouro-400 font-semibold text-marinho-950", className)} aria-hidden>
    {primeiroNome(nome)[0] || "?"}
  </span>
);

// Fecha ao clicar fora ou apertar Esc.
const useFecharFora = (aberto, fechar, refs) => {
  useEffect(() => {
    if (!aberto) return undefined;
    const clique = (e) => { if (!refs.some((r) => r.current?.contains(e.target))) fechar(); };
    const tecla = (e) => e.key === "Escape" && fechar();
    document.addEventListener("mousedown", clique);
    document.addEventListener("keydown", tecla);
    return () => { document.removeEventListener("mousedown", clique); document.removeEventListener("keydown", tecla); };
  }, [aberto, fechar, refs]);
};

// Sino de avisos (comunicados da equipe) no header do aluno.
const Sino = () => {
  const { dados: avisos, recarregar } = useApi("/aluno/notificacoes", { frescorMs: 60_000 });
  const [aberto, setAberto] = useState(false);
  const botao = useRef(null);
  const caixa = useRef(null);
  const fechar = useCallback(() => setAberto(false), []);
  useFecharFora(aberto, fechar, [botao, caixa]);
  const novos = avisos?.filter((a) => !a.lidaEm).length || 0;
  const abrir = () => {
    setAberto((a) => !a);
    if (!aberto && novos) api.post("/aluno/notificacoes/lidas").then(recarregar).catch(() => {});
  };
  return (
    <div className="relative">
      <button ref={botao} type="button" onClick={abrir} aria-expanded={aberto} aria-label={novos ? `Avisos: ${novos} novo(s)` : "Avisos"}
        className="relative grid size-9 place-items-center rounded-md text-marinho-200 hover:bg-white/10 hover:text-white">
        <Bell className="size-4" />
        {novos > 0 && <span className="absolute right-1.5 top-1.5 grid min-w-3.5 place-items-center rounded-full bg-ouro-400 px-0.5 text-[0.5625rem] font-bold leading-3.5 text-marinho-950">{novos}</span>}
      </button>
      {aberto && (
        <div ref={caixa} className="fixed inset-x-2 top-12 z-50 animate-surgir overflow-hidden rounded-lg bg-white shadow-flutuante ring-1 ring-slate-200 sm:absolute sm:inset-x-auto sm:right-0 sm:top-10 sm:w-80">
          <p className="border-b border-slate-100 px-3 py-2 text-[0.75rem] font-semibold text-marinho-900">Avisos da equipe</p>
          {!avisos?.length ? <p className="px-3 py-6 text-center text-[0.7812rem] text-slate-500">Nenhum aviso por enquanto.</p> : (
            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
              {avisos.slice(0, 20).map((a) => (
                <li key={a.id} className="px-3 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[0.8125rem] font-medium text-marinho-900">{!a.lidaEm && <span className="mr-1.5 inline-block size-1.5 rounded-full bg-ouro-400 align-middle" aria-label="Novo" />}{a.titulo}</p>
                    <span className="shrink-0 text-[0.6875rem] text-slate-400">{relativo(a.createdAt)}</span>
                  </div>
                  {a.mensagem && <p className="mt-0.5 whitespace-pre-wrap text-[0.7812rem] text-slate-600">{a.mensagem}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

const MenuUsuario = () => {
  const { usuario, sair } = useAuth();
  const navegar = useNavigate();
  const [aberto, setAberto] = useState(false);
  const botao = useRef(null);
  const caixa = useRef(null);
  const fechar = useCallback(() => setAberto(false), []);
  useFecharFora(aberto, fechar, [botao, caixa]);
  return (
    <div className="relative hidden lg:block">
      <button ref={botao} type="button" onClick={() => setAberto((a) => !a)} aria-expanded={aberto} aria-haspopup="menu"
        className="flex h-8 items-center gap-2 rounded-full py-1 pl-1 pr-2 text-white hover:bg-white/10">
        <Avatar nome={usuario?.nome} className="size-6 text-[0.6875rem]" />
        <span className="max-w-28 truncate text-[0.8125rem]">{primeiroNome(usuario?.nome)}</span>
        <ChevronDown className="size-3.5 text-marinho-200" aria-hidden />
      </button>
      {aberto && (
        <div ref={caixa} role="menu" className="absolute right-0 top-10 w-56 animate-surgir overflow-hidden rounded-lg bg-white py-1 shadow-flutuante ring-1 ring-slate-200">
          <div className="border-b border-slate-100 px-3 py-2">
            <p className="truncate text-[0.8125rem] font-medium text-marinho-900">{usuario?.nome}</p>
            <p className="truncate text-[0.6875rem] text-slate-500">{usuario?.email}</p>
          </div>
          <Link to="/aluno/perfil" role="menuitem" onClick={fechar} className="flex items-center gap-2 px-3 py-1.5 text-[0.8125rem] text-slate-700 hover:bg-slate-50"><User className="size-3.5" /> Meu perfil</Link>
          <button type="button" role="menuitem" onClick={() => { sair(); navegar("/login"); }} className="flex w-full items-center gap-2 px-3 py-1.5 text-[0.8125rem] text-red-600 hover:bg-red-50"><LogOut className="size-3.5" /> Sair</button>
        </div>
      )}
    </div>
  );
};

// Menu completo: folha lateral no celular, painel suspenso no computador.
const PainelMenu = ({ aberto, fechar, menu, ancora, largura }) => {
  const { usuario, sair } = useAuth();
  const navegar = useNavigate();
  const caixa = useRef(null);
  useFecharFora(aberto, fechar, [caixa, ancora]);
  useEffect(() => {
    if (!aberto) return undefined;
    const largo = window.matchMedia("(min-width: 1024px)").matches;
    if (!largo) document.body.style.overflow = "hidden";
    caixa.current?.querySelector("a")?.focus({ preventScroll: true });
    return () => { document.body.style.overflow = ""; };
  }, [aberto]);
  if (!aberto) return null;

  const grupos = menu.map((g) => (
    <div key={g.secao || "principal"} className="min-w-0">
      {g.secao && <p className="mb-1 px-2 text-[0.6562rem] font-semibold uppercase tracking-wider text-slate-400">{g.secao}</p>}
      <ul className="space-y-0.5">
        {g.itens.map((m) => (
          <li key={m.to}>
            <NavLink to={m.to} end={m.fim} onClick={fechar} onMouseEnter={aoApontar(m.to)} onFocus={aoApontar(m.to)}
              className={({ isActive }) => cx("group flex items-center gap-3 rounded-md px-2 py-2 transition-colors", isActive ? "bg-marinho-50" : "hover:bg-slate-50")}>
              {({ isActive }) => (
                <>
                  <span className={cx("grid size-8 shrink-0 place-items-center rounded-md ring-1", isActive ? "bg-marinho-900 text-ouro-300 ring-marinho-900" : "bg-white text-marinho-700 ring-slate-200 group-hover:ring-slate-300")}>
                    <m.icone className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block text-[0.8125rem] font-medium text-marinho-900">{m.rotulo}</span>
                    <span className="block truncate text-[0.7188rem] text-slate-500">{m.desc}</span>
                  </span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  ));

  return (
    <>
      <div className="fixed inset-0 top-12 z-30 bg-marinho-950/40 lg:bg-marinho-950/15" aria-hidden />
      <div ref={caixa} id="menu-principal" role="dialog" aria-label="Menu" className="fixed inset-x-0 bottom-0 top-12 z-40 flex animate-surgir flex-col bg-white lg:bottom-auto lg:border-b lg:border-slate-200 lg:shadow-flutuante">
        <nav className={cx("mx-auto grid w-full flex-1 content-start", largura, " gap-5 overflow-y-auto px-3 py-4 sm:px-5 lg:flex-none lg:gap-8 lg:py-5", menu.length > 2 ? "lg:grid-cols-4" : "lg:grid-cols-3")} aria-label="Menu principal">
          {grupos}
        </nav>
        <div className="flex items-center gap-3 border-t border-slate-100 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <Avatar nome={usuario?.nome} className="size-8 text-xs" />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[0.8125rem] font-medium text-marinho-900">{usuario?.nome}</p>
            <p className="truncate text-[0.6875rem] text-slate-500">{PAPEL[usuario?.papel]}</p>
          </div>
          <button type="button" onClick={() => { sair(); navegar("/login"); }} className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[0.8125rem] font-medium text-red-600 hover:bg-red-50"><LogOut className="size-3.5" /> Sair</button>
        </div>
      </div>
    </>
  );
};

const Estrutura = ({ menu, itensPaleta, buscaAlunos, largura, sino, extra }) => {
  const { ehEquipe } = useAuth();
  const local = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);
  const [paleta, setPaleta] = useState(false);
  const botaoMenu = useRef(null);
  const abrirPaleta = useCallback(() => { setMenuAberto(false); setPaleta(true); }, []);
  const fecharMenu = useCallback(() => setMenuAberto(false), []);
  useAtalhoPaleta(abrirPaleta);

  useEffect(() => { precarregarArea(ehEquipe); }, [ehEquipe]);
  useEffect(() => { setMenuAberto(false); window.scrollTo(0, 0); }, [local.pathname]);

  const topo = menu.flatMap((g) => g.itens).filter((m) => m.topo);

  return (
    <div className="min-h-dvh">
      <BarraCarregando />
      <header className="sticky top-0 z-50 h-12 bg-marinho-900 text-white">
        <div className={cx("mx-auto flex h-full items-center gap-1 px-2 sm:px-4 lg:px-5", largura)}>
          <button ref={botaoMenu} type="button" onClick={() => setMenuAberto((a) => !a)} aria-expanded={menuAberto} aria-controls="menu-principal"
            className="grid size-9 place-items-center rounded-md text-marinho-100 hover:bg-white/10 hover:text-white" aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}>
            {menuAberto ? <X className="size-[1.125rem]" /> : <Menu className="size-[1.125rem]" />}
          </button>
          <Link to="/" className="mr-3 flex shrink-0 items-center gap-2 pl-1" aria-label="Mentoria Aprova — início">
            <img src="/icone.png" alt="" width="24" height="24" className="size-6 rounded bg-white p-0.5" />
            <span className="hidden text-[0.8125rem] font-semibold tracking-wide sm:inline">Mentoria <span className="text-ouro-300">Aprova</span></span>
          </Link>

          <nav className="hidden h-full items-stretch gap-0.5 lg:flex" aria-label="Atalhos">
            {topo.map((m) => (
              <NavLink key={m.to} to={m.to} end={m.fim} onMouseEnter={aoApontar(m.to)} onFocus={aoApontar(m.to)}
                className={({ isActive }) => cx("relative flex items-center px-2.5 text-[0.8125rem] font-medium transition-colors",
                  isActive ? "text-white after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-ouro-400" : "text-marinho-200 hover:text-white")}>
                {m.rotulo}
              </NavLink>
            ))}
          </nav>

          <button type="button" onClick={abrirPaleta} className="ml-auto flex h-8 items-center gap-2 rounded-md px-2 text-[0.8125rem] text-marinho-200 ring-1 ring-white/10 hover:bg-white/5 hover:text-white sm:w-56 sm:px-2.5 xl:w-64" aria-label="Buscar">
            <Search className="size-3.5 shrink-0" aria-hidden />
            <span className="hidden flex-1 truncate text-left sm:inline">{buscaAlunos ? "Buscar aluno…" : "Ir para…"}</span>
            <kbd className="hidden rounded bg-white/10 px-1 font-sans text-[0.625rem] sm:inline">Ctrl K</kbd>
          </button>
          {sino && <Sino />}
          <MenuUsuario />
        </div>
      </header>

      <PainelMenu aberto={menuAberto} fechar={fecharMenu} menu={menu} ancora={botaoMenu} largura={largura} />

      <main className={cx("mx-auto w-full px-3 pb-12 pt-6 sm:px-5 lg:px-6", largura)}>
        <Suspense fallback={<div className="h-40" aria-busy="true" />}>
          <div key={local.pathname} className="animate-surgir">
            <Outlet />
          </div>
        </Suspense>
      </main>

      <PaletaComandos aberta={paleta} aoFechar={() => setPaleta(false)} itens={itensPaleta} buscaAlunos={buscaAlunos} />
      {extra}
    </div>
  );
};

const paraPaleta = (menu) => menu.flatMap((g) => g.itens.map((m) => ({ rotulo: m.rotulo, icone: m.icone, para: m.to, grupo: "Telas" })));

const ATALHO_EQUIPE = { secao: "Equipe", itens: [{ to: "/admin", icone: LayoutDashboard, rotulo: "Painel da equipe", desc: "Voltar à gestão" }] };
const ATALHO_ALUNO = { secao: "Aluno", itens: [{ to: "/aluno", icone: Eye, rotulo: "Ver como aluno", desc: "A plataforma pelo olhar do aluno" }] };

export const LayoutAluno = () => {
  const { ehEquipe, usuario } = useAuth();
  const menu = ehEquipe ? [...MENU_ALUNO, ATALHO_EQUIPE] : MENU_ALUNO;
  return <Estrutura menu={menu} itensPaleta={paraPaleta(menu)} largura="max-w-7xl" sino extra={<MascoteFlutuante nome={primeiroNome(usuario?.nome)} />} />;
};

export const LayoutAdmin = () => {
  const menu = [...MENU_ADMIN, ATALHO_ALUNO];
  return <Estrutura menu={menu} itensPaleta={paraPaleta(menu)} buscaAlunos largura="max-w-[96rem]" />;
};
