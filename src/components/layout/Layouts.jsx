import { useState } from "react";
import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
import {
  Home, BookOpen, PlayCircle, BarChart3, Trophy, User, CreditCard, LogOut, LayoutDashboard, Users, AlertTriangle, GraduationCap,
  Settings, RefreshCw, ScrollText, Flag, Wallet, Menu, X, Eye,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { cx } from "../ui";
import { primeiroNome, PAPEL } from "../../utils/formato";

const Logo = ({ claro }) => (
  <Link to="/" className="flex items-center gap-2" aria-label="Mentoria Aprova — início">
    {claro ? (
      <>
        <img src="/icone.png" alt="" className="size-8 rounded-md bg-white p-0.5" width="32" height="32" />
        <span className="text-sm font-bold tracking-wide text-white">MENTORIA <span className="text-ouro-300">APROVA</span></span>
      </>
    ) : (
      <img src="/logo.png" alt="Mentoria Aprova" className="h-9 w-auto" width="108" height="36" />
    )}
  </Link>
);

const ItemMenu = ({ to, icone: Icone, children, fim, aoClicar }) => (
  <NavLink
    to={to}
    end={fim}
    onClick={aoClicar}
    className={({ isActive }) =>
      cx("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors", isActive ? "bg-white/10 text-white" : "text-marinho-100/80 hover:bg-white/5 hover:text-white")
    }
  >
    {({ isActive }) => (
      <>
        <Icone className={cx("size-[18px]", isActive && "text-ouro-300")} aria-hidden />
        {children}
      </>
    )}
  </NavLink>
);

const RodapeUsuario = () => {
  const { usuario, sair } = useAuth();
  const navegar = useNavigate();
  return (
    <div className="border-t border-white/10 p-3">
      <div className="flex items-center gap-3 px-2 py-1">
        <div className="grid size-9 place-items-center rounded-full bg-ouro-400 text-sm font-bold text-marinho-950">{primeiroNome(usuario?.nome)[0]}</div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">{usuario?.nome}</p>
          <p className="truncate text-xs text-marinho-200">{PAPEL[usuario?.papel]}</p>
        </div>
        <button type="button" onClick={() => { sair(); navegar("/login"); }} className="rounded-md p-1.5 text-marinho-200 hover:bg-white/10 hover:text-white" aria-label="Sair">
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );
};

const MENU_ALUNO = [
  { to: "/aluno", icone: Home, rotulo: "Início", curto: "Início", fim: true },
  { to: "/aluno/mentorias", icone: BookOpen, rotulo: "Minhas mentorias", curto: "Mentorias" },
  { to: "/aluno/aulas-gravadas", icone: PlayCircle, rotulo: "Aulas gravadas", curto: "Aulas" },
  { to: "/aluno/desempenho", icone: BarChart3, rotulo: "Desempenho" },
  { to: "/aluno/conquistas", icone: Trophy, rotulo: "Conquistas" },
  { to: "/aluno/assinatura", icone: CreditCard, rotulo: "Assinatura" },
  { to: "/aluno/perfil", icone: User, rotulo: "Perfil" },
];

export const LayoutAluno = () => {
  const { ehEquipe } = useAuth();
  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-marinho-900 lg:flex">
        <div className="flex h-16 items-center px-5"><Logo claro /></div>
        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Menu do aluno">
          {MENU_ALUNO.map((m) => <ItemMenu key={m.to} to={m.to} icone={m.icone} fim={m.fim}>{m.rotulo}</ItemMenu>)}
          {ehEquipe && <ItemMenu to="/admin" icone={LayoutDashboard}>Painel da equipe</ItemMenu>}
        </nav>
        <RodapeUsuario />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Logo />
        <NavLink to="/aluno/perfil" className="rounded-full p-1.5 text-marinho-800" aria-label="Perfil"><User className="size-5" /></NavLink>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-6 lg:pb-10 lg:pt-8">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Navegação principal">
        {MENU_ALUNO.slice(0, 5).map((m) => (
          <NavLink key={m.to} to={m.to} end={m.fim} className={({ isActive }) => cx("flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium", isActive ? "text-marinho-900" : "text-slate-500")}>
            {({ isActive }) => (
              <>
                <m.icone className={cx("size-5", isActive && "text-ouro-500")} aria-hidden />
                {m.curto || m.rotulo}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

const MENU_ADMIN = [
  { secao: "Visão geral", itens: [
    { to: "/admin", icone: LayoutDashboard, rotulo: "Painel", fim: true },
    { to: "/admin/risco", icone: AlertTriangle, rotulo: "Alunos em risco" },
  ] },
  { secao: "Gestão", itens: [
    { to: "/admin/alunos", icone: Users, rotulo: "Alunos" },
    { to: "/admin/mentorias", icone: GraduationCap, rotulo: "Mentorias e regras" },
    { to: "/admin/reportes", icone: Flag, rotulo: "Questões reportadas" },
    { to: "/admin/financeiro", icone: Wallet, rotulo: "Financeiro" },
  ] },
  { secao: "Sistema", itens: [
    { to: "/admin/configuracoes", icone: Settings, rotulo: "Configurações" },
    { to: "/admin/sistema-antigo", icone: RefreshCw, rotulo: "Sistema antigo" },
    { to: "/admin/auditoria", icone: ScrollText, rotulo: "Auditoria" },
  ] },
];

export const LayoutAdmin = () => {
  const [menuAberto, setMenuAberto] = useState(false);
  const fechar = () => setMenuAberto(false);
  const menu = (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Menu da equipe">
      {MENU_ADMIN.map((g) => (
        <div key={g.secao}>
          <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-marinho-300">{g.secao}</p>
          <div className="space-y-1">{g.itens.map((m) => <ItemMenu key={m.to} to={m.to} icone={m.icone} fim={m.fim} aoClicar={fechar}>{m.rotulo}</ItemMenu>)}</div>
        </div>
      ))}
      <div>
        <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-marinho-300">Área do aluno</p>
        <ItemMenu to="/aluno" icone={Eye} aoClicar={fechar}>Ver como aluno</ItemMenu>
      </div>
    </nav>
  );
  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-marinho-900 lg:flex">
        <div className="flex h-16 items-center px-5"><Logo claro /></div>
        {menu}
        <RodapeUsuario />
      </aside>

      {menuAberto && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-marinho-950/50" onClick={fechar} aria-hidden />
          <aside className="absolute inset-y-0 left-0 flex w-72 animate-surgir flex-col bg-marinho-900">
            <div className="flex h-14 items-center justify-between px-4">
              <Logo claro />
              <button type="button" onClick={fechar} className="p-1 text-white" aria-label="Fechar menu"><X className="size-5" /></button>
            </div>
            {menu}
            <RodapeUsuario />
          </aside>
        </div>
      )}

      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setMenuAberto(true)} className="p-1 text-marinho-900" aria-label="Abrir menu"><Menu className="size-5" /></button>
        <Logo />
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        <Outlet />
      </main>
    </div>
  );
};
