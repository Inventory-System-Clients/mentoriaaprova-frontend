import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../api/cliente";
import { Botao, Campo, Cartao, Esqueleto, Vazio, cx } from "../../components/ui";
import { CartaoPlano, descreverOpcao } from "../../components/planos/Planos";
import { dinheiro } from "../../utils/formato";

// Compra pelo site: escolhe o plano e a forma de pagamento, cria a conta e
// segue para o pagamento. O acesso é liberado quando o pagamento é confirmado.

const mascaraCpf = (v) => v.replace(/\D/g, "").slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
const mascaraFone = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3") : d.replace(/(\d{2})(\d{0,4})(\d{0,4})/, (_, a, b, c) => `(${a}) ${b}${c ? `-${c}` : ""}`);
};

const Topo = () => (
  <header className="bg-marinho-900">
    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
      <Link to="/planos" className="flex items-center gap-2.5">
        <img src="/icone.png" alt="" className="size-8 rounded-md bg-white p-0.5" width="32" height="32" />
        <span className="text-sm font-bold tracking-wide text-white">MENTORIA <span className="text-ouro-300">APROVA</span></span>
      </Link>
      <Link to="/login" className="text-[0.8125rem] font-medium text-marinho-100 hover:text-white">Já sou aluno · Entrar</Link>
    </div>
  </header>
);

const Finalizar = ({ plano, opcao, voltar }) => {
  const { usuario, entrarComToken } = useAuth();
  const [f, setF] = useState({ nome: "", email: "", telefone: "", cpf: "", senha: "", cupom: "", aceite: false, site: "" });
  const [simulacao, setSimulacao] = useState(null);
  const [erro, setErro] = useState("");
  const [contaExiste, setContaExiste] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const d = descreverOpcao(opcao, plano);
  const valor = simulacao?.valorCentavos ?? opcao.valorCentavos;

  const aplicarCupom = async () => {
    setErro("");
    try { setSimulacao(await api.post("/publico/planos/simular", { planoId: plano.id, forma: opcao.forma, cupom: f.cupom })); } catch (e) { setSimulacao(null); setErro(e.message); }
  };

  const enviar = async (e) => {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      if (usuario) {
        const r = await api.post("/aluno/assinaturas", { planoId: plano.id, forma: opcao.forma, cupom: simulacao?.cupom || undefined });
        window.location.href = r.checkoutUrl;
        return;
      }
      const r = await api.post("/publico/assinar", { ...f, planoId: plano.id, forma: opcao.forma, cupom: simulacao?.cupom || undefined });
      entrarComToken(r.token, r.usuario);
      window.location.href = r.checkoutUrl;
    } catch (err) {
      setErro(err.message);
      setContaExiste(err.status === 409);
      setEnviando(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <form onSubmit={enviar} className="space-y-4" noValidate>
        <button type="button" onClick={voltar} className="inline-flex items-center gap-1 text-[0.8125rem] font-medium text-slate-500 hover:text-marinho-800"><ArrowLeft className="size-4" aria-hidden /> Trocar plano</button>
        {usuario ? (
          <Cartao className="p-4 text-[0.875rem] text-slate-700">Você está entrando como <strong>{usuario.nome}</strong> ({usuario.email}).</Cartao>
        ) : (
          <Cartao className="space-y-4 p-5">
            <h2 className="text-[0.9375rem] font-semibold text-marinho-900">Seus dados</h2>
            <Campo rotulo="Nome completo" autoComplete="name" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo rotulo="E-mail" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} ajuda="Será o seu login na plataforma." />
              <Campo rotulo="WhatsApp" inputMode="tel" autoComplete="tel" value={f.telefone} onChange={(e) => setF({ ...f, telefone: mascaraFone(e.target.value) })} placeholder="(85) 99999-9999" />
              <Campo rotulo="CPF" inputMode="numeric" value={f.cpf} onChange={(e) => setF({ ...f, cpf: mascaraCpf(e.target.value) })} ajuda="Exigido para emitir boleto e nota." />
              <Campo rotulo="Crie uma senha" type="password" autoComplete="new-password" value={f.senha} onChange={(e) => setF({ ...f, senha: e.target.value })} ajuda="Mínimo de 8 caracteres, com letras e números." />
            </div>
            {/* Campo isca para robôs (escondido das pessoas). */}
            <input type="text" name="site" tabIndex={-1} autoComplete="off" value={f.site} onChange={(e) => setF({ ...f, site: e.target.value })} className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden />
            <label className="flex items-start gap-2 text-[0.8125rem] text-slate-600">
              <input type="checkbox" className="mt-0.5" checked={f.aceite} onChange={(e) => setF({ ...f, aceite: e.target.checked })} />
              Li e aceito os termos de uso e a política de privacidade da Mentoria Aprova (LGPD).
            </label>
          </Cartao>
        )}
        {erro && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-[0.8125rem] text-red-700" role="alert">
            {erro} {contaExiste && <Link to="/login" state={{ de: "/aluno/assinatura" }} className="font-semibold underline">Entrar agora</Link>}
          </p>
        )}
        <Botao type="submit" variante="destaque" tamanho="lg" className="w-full sm:w-auto" carregando={enviando} icone={Lock}
          disabled={!usuario && (!f.nome || !f.email || !f.telefone || !f.cpf || f.senha.length < 8 || !/[A-Za-z]/.test(f.senha) || !/\d/.test(f.senha) || !f.aceite)}>
          Ir para o pagamento
        </Botao>
        <p className="flex items-center gap-1.5 text-[0.75rem] text-slate-500"><ShieldCheck className="size-4 text-emerald-500" aria-hidden /> Pagamento em ambiente seguro. Liberamos seu acesso assim que o pagamento for confirmado.</p>
      </form>

      <Cartao className="h-fit space-y-3 p-5 lg:sticky lg:top-6">
        <p className="text-[0.75rem] font-medium uppercase tracking-wide text-slate-400">Resumo</p>
        <div>
          <p className="text-[0.9375rem] font-semibold text-marinho-900">{plano.nome}</p>
          <p className="text-[0.75rem] text-slate-500">{d.detalhe}</p>
        </div>
        <div className="flex items-end gap-2">
          <Campo className="flex-1" rotulo="Cupom" value={f.cupom} onChange={(e) => { setF({ ...f, cupom: e.target.value.toUpperCase() }); setSimulacao(null); }} />
          <Botao type="button" variante="secundario" onClick={aplicarCupom} disabled={!f.cupom}>Aplicar</Botao>
        </div>
        <div className="border-t border-slate-100 pt-3">
          {simulacao?.cupom && <p className="text-[0.75rem] text-emerald-600">Cupom {simulacao.cupom}: de {dinheiro(simulacao.valorOriginalCentavos)} por</p>}
          <p className="text-2xl font-semibold tracking-tight text-marinho-900">
            {opcao.forma === "cartao_recorrente" && plano.periodoMeses > 1 && opcao.frequenciaMeses === 1 ? `${plano.periodoMeses}x de ${dinheiro(valor)}` : dinheiro(valor)}
          </p>
          <p className="text-[0.75rem] text-slate-500">{opcao.forma === "cartao_recorrente" ? "Cobrança automática no cartão. Cancele quando quiser; o acesso vai até o fim do período pago." : "Pagamento único do período. Avisamos antes de vencer para renovar."}</p>
        </div>
      </Cartao>
    </div>
  );
};

const Planos = () => {
  const [planos, setPlanos] = useState(null);
  const [erro, setErro] = useState("");
  const [escolha, setEscolha] = useState(null);
  useEffect(() => {
    api.get("/publico/planos").then(setPlanos).catch((e) => setErro(e.message));
  }, []);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [escolha]);
  useEffect(() => { const antes = document.title; document.title = "Planos · Mentoria Aprova"; return () => { document.title = antes; }; }, []);
  // "Melhor custo": menor preço por mês de acesso (à vista), se houver diferença.
  const porMes = (p) => p.valorCentavos / p.periodoMeses;
  const destaque = planos?.length > 1 ? planos.reduce((a, b) => (porMes(b) < porMes(a) ? b : a)) : null;
  return (
    <div className="min-h-dvh bg-[#f6f7f9]">
      <Topo />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {!escolha && (
          <div className="mb-8 max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-marinho-900 sm:text-3xl">Escolha seu plano e comece hoje</h1>
            <p className="mt-2 text-[0.9375rem] text-slate-600">Trilha com metas, avaliações que liberam a próxima etapa, videoaulas, aulas ao vivo e acompanhamento da equipe.</p>
          </div>
        )}
        {erro ? <Cartao><Vazio titulo="Não foi possível carregar os planos" descricao={erro} /></Cartao>
          : !planos ? <div className="grid gap-4 md:grid-cols-2"><Esqueleto className="h-72" /><Esqueleto className="h-72" /></div>
          : escolha ? <Finalizar plano={escolha.plano} opcao={escolha.opcao} voltar={() => setEscolha(null)} />
          : planos.length === 0 ? <Cartao><Vazio titulo="Vendas abrem em breve" descricao="Fale com a equipe da Mentoria Aprova para se matricular." /></Cartao>
          : (
            <div className={cx("grid gap-4", planos.length > 1 && "md:grid-cols-2", planos.length > 2 && "xl:grid-cols-3")}>
              {planos.map((p) => <CartaoPlano key={p.id} plano={p} destaque={destaque?.id === p.id} onEscolher={(plano, opcao) => setEscolha({ plano, opcao })} />)}
            </div>
          )}
      </main>
    </div>
  );
};

export default Planos;
