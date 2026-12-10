import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck, Target, TrendingUp } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { Botao, Campo, Modal } from "../../components/ui";
import { api } from "../../api/cliente";

const PONTOS = [
  { icone: Target, texto: "Metas semanais e um próximo passo claro todos os dias" },
  { icone: TrendingUp, texto: "Seu desempenho por disciplina e o que revisar" },
  { icone: ShieldCheck, texto: "Avaliações que liberam a próxima etapa da sua mentoria" },
];

const Login = () => {
  const { entrar, usuario, avisoSessao } = useAuth();
  const navegar = useNavigate();
  const local = useLocation();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [verSenha, setVerSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [ajuda, setAjuda] = useState(false);
  const [suporte, setSuporte] = useState(null);

  useEffect(() => {
    if (ajuda && !suporte) api.get("/auth/suporte").then(setSuporte).catch(() => setSuporte({}));
  }, [ajuda, suporte]);

  if (usuario) return <Navigate to={local.state?.de || (usuario.papel === "ALUNO" ? "/aluno" : "/admin")} replace />;

  const enviar = async (e) => {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      const u = await entrar(email, senha);
      navegar(local.state?.de || (u.papel === "ALUNO" ? "/aluno" : "/admin"), { replace: true });
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const whats = suporte?.whatsappSuporte?.replace(/\D/g, "");

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-marinho-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <img src="/icone.png" alt="" className="size-10 rounded-lg bg-white p-1" width="40" height="40" />
          <span className="font-bold tracking-wide">MENTORIA <span className="text-ouro-300">APROVA</span></span>
        </div>
        <div className="max-w-md">
          <h1 className="text-4xl font-bold leading-tight">Constância hoje, <span className="text-ouro-300">aprovação</span> amanhã.</h1>
          <ul className="mt-8 space-y-4">
            {PONTOS.map(({ icone: Icone, texto }) => (
              <li key={texto} className="flex items-start gap-3 text-marinho-100">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10"><Icone className="size-4 text-ouro-300" aria-hidden /></span>
                <span className="pt-1 text-sm">{texto}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-marinho-300">© {new Date().getFullYear()} Mentoria Aprova</p>
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full border-[2.5rem] border-ouro-400/10" aria-hidden />
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <img src="/logo.png" alt="Mentoria Aprova" className="mx-auto mb-8 h-14 w-auto lg:hidden" width="168" height="56" />
          <h2 className="text-xl font-semibold text-marinho-900">Entrar</h2>
          <p className="mt-1 text-sm text-slate-500">Use o mesmo e-mail e senha da plataforma da Mentoria Aprova.</p>

          {avisoSessao && <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{avisoSessao}</p>}

          <form onSubmit={enviar} className="mt-6 space-y-4" noValidate>
            <Campo rotulo="E-mail ou usuário" type="text" autoComplete="username" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <div className="relative">
              <Campo rotulo="Senha" type={verSenha ? "text" : "password"} autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
              <button type="button" onClick={() => setVerSenha((v) => !v)} className="absolute right-2 top-[1.875rem] rounded p-1.5 text-slate-400 hover:text-slate-600" aria-label={verSenha ? "Ocultar senha" : "Mostrar senha"}>
                {verSenha ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{erro}</p>}
            <Botao type="submit" tamanho="lg" className="w-full" carregando={enviando} disabled={!email || !senha}>Entrar</Botao>
          </form>
          <button type="button" onClick={() => setAjuda(true)} className="mt-4 w-full text-center text-sm font-medium text-marinho-700 hover:underline">Esqueci minha senha</button>
          <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">Ainda não é aluno? <Link to="/planos" className="font-semibold text-marinho-800 hover:underline">Conheça os planos</Link></p>
        </div>
      </section>

      <Modal aberto={ajuda} aoFechar={() => setAjuda(false)} titulo="Recuperar acesso">
        <p className="text-sm text-slate-600">Fale com a equipe da Mentoria Aprova: enviamos um link seguro para você criar uma nova senha.</p>
        <div className="mt-4 space-y-2 text-sm">
          {whats && <a className="block rounded-lg bg-emerald-50 px-3 py-2 font-medium text-emerald-800 hover:bg-emerald-100" href={`https://wa.me/${whats}?text=${encodeURIComponent("Olá! Preciso redefinir minha senha da Mentoria Aprova.")}`} target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a>}
          {suporte?.emailSuporte && <a className="block rounded-lg bg-marinho-50 px-3 py-2 font-medium text-marinho-800" href={`mailto:${suporte.emailSuporte}`}>{suporte.emailSuporte}</a>}
          {suporte && !whats && !suporte.emailSuporte && <p className="text-slate-500">Procure a equipe pelos canais que você já usa com a Mentoria Aprova.</p>}
        </div>
      </Modal>
    </div>
  );
};

export default Login;
