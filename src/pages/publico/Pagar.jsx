import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Copy, CreditCard, FileText, Loader2, Lock, QrCode, ShieldCheck } from "lucide-react";
import { api } from "../../api/cliente";
import { Botao, Campo, Cartao, Esqueleto, Segmentos, Vazio, cx, useAviso } from "../../components/ui";
import { Aprovinho } from "../../components/mascote/Aprovinho";
import { data, dinheiro } from "../../utils/formato";

// Pagamento de uma cobrança (SumUp): Pix, boleto ou cartão, escolhidos aqui.
// O link chega por WhatsApp ou pelo botão "Pagar" da plataforma.

const SDK_SUMUP = "https://gateway.sumup.com/gateway/ecom/card/v2/sdk.js";
const mascaraCpf = (v) => v.replace(/\D/g, "").slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
const mascaraCep = (v) => v.replace(/\D/g, "").slice(0, 8).replace(/(\d{5})(\d)/, "$1-$2");

const carregarSdk = () => new Promise((ok, falha) => {
  if (window.SumUpCard) return ok(window.SumUpCard);
  const s = document.createElement("script");
  s.src = SDK_SUMUP;
  s.onload = () => ok(window.SumUpCard);
  s.onerror = () => falha(new Error("Não foi possível carregar o formulário do cartão. Recarregue a página."));
  document.head.appendChild(s);
});

const Copiar = ({ texto, rotulo }) => {
  const avisar = useAviso();
  return (
    <div className="flex items-stretch gap-2">
      <code className="min-w-0 flex-1 truncate rounded-md bg-slate-50 px-3 py-2 font-mono text-[0.75rem] text-slate-700 ring-1 ring-slate-200" title={texto}>{texto}</code>
      <Botao variante="secundario" icone={Copy} onClick={() => navigator.clipboard.writeText(texto).then(() => avisar(`${rotulo} copiado.`), () => avisar("Não foi possível copiar. Selecione o código e copie manualmente.", "erro"))}>Copiar</Botao>
    </div>
  );
};

const Aguardando = ({ texto = "Aguardando a confirmação do pagamento…" }) => (
  <p className="flex items-center gap-2 text-[0.8125rem] text-slate-500"><Loader2 className="size-4 animate-spin" aria-hidden /> {texto}</p>
);

const Pix = ({ codigo, c, aoGerar }) => {
  const avisar = useAviso();
  const [cpf, setCpf] = useState("");
  const [gerando, setGerando] = useState(false);
  const gerar = async () => {
    setGerando(true);
    try { aoGerar(await api.post(`/publico/cobrancas/${codigo}/pix`, { cpf })); } catch (e) { avisar(e.message, "erro"); } finally { setGerando(false); }
  };
  if (c.pix?.copiaECola || c.pix?.qrUrl) {
    return (
      <div className="space-y-4">
        {c.pix.qrUrl && <img src={c.pix.qrUrl} alt="QR code do Pix" className="mx-auto size-56 rounded-lg ring-1 ring-slate-200" />}
        {c.pix.copiaECola && <Copiar texto={c.pix.copiaECola} rotulo="Código Pix" />}
        <p className="text-[0.8125rem] text-slate-600">Abra o app do seu banco, escolha Pix e leia o QR code ou cole o código. A confirmação costuma sair em segundos.</p>
        <Aguardando />
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {c.precisaCpf && <Campo rotulo="Seu CPF" inputMode="numeric" value={cpf} onChange={(e) => setCpf(mascaraCpf(e.target.value))} />}
      <Botao variante="destaque" tamanho="lg" icone={QrCode} onClick={gerar} carregando={gerando} disabled={c.precisaCpf && cpf.replace(/\D/g, "").length !== 11}>Gerar Pix</Botao>
    </div>
  );
};

const Boleto = ({ codigo, c, aoGerar }) => {
  const avisar = useAviso();
  const [f, setF] = useState({ cpf: "", cep: "", logradouro: "", complemento: "", cidade: "", uf: "" });
  const [gerando, setGerando] = useState(false);
  // Preenche o endereço pelo CEP (ViaCEP); se falhar, o aluno digita.
  const buscarCep = async (cep) => {
    const d = cep.replace(/\D/g, "");
    if (d.length !== 8) return;
    try {
      const r = await (await fetch(`https://viacep.com.br/ws/${d}/json/`)).json();
      if (!r.erro) setF((x) => ({ ...x, logradouro: x.logradouro || [r.logradouro, r.bairro].filter(Boolean).join(", "), cidade: r.localidade || x.cidade, uf: r.uf || x.uf }));
    } catch { /* segue manual */ }
  };
  const gerar = async () => {
    setGerando(true);
    try {
      aoGerar(await api.post(`/publico/cobrancas/${codigo}/boleto`, { cpf: f.cpf, endereco: { cep: f.cep, logradouro: f.logradouro, complemento: f.complemento, cidade: f.cidade, uf: f.uf } }));
    } catch (e) { avisar(e.message, "erro"); } finally { setGerando(false); }
  };
  if (c.boleto?.url || c.boleto?.linhaDigitavel) {
    return (
      <div className="space-y-4">
        {c.boleto.url && <a href={c.boleto.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-md bg-marinho-900 px-5 text-sm font-medium text-white hover:bg-marinho-800"><FileText className="size-4" aria-hidden /> Abrir boleto (PDF)</a>}
        {c.boleto.linhaDigitavel && <Copiar texto={c.boleto.linhaDigitavel} rotulo="Código de barras" />}
        <p className="text-[0.8125rem] text-slate-600">O boleto compensa em até 2 dias úteis. Seu acesso é liberado assim que o banco confirmar{c.boleto.validoAte ? `; vence em ${data(c.boleto.validoAte)}` : ""}.</p>
        <Aguardando texto="Aguardando a compensação do boleto…" />
      </div>
    );
  }
  const okEndereco = f.cep.replace(/\D/g, "").length === 8 && f.logradouro && f.cidade && f.uf.length === 2;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {c.precisaCpf && <Campo rotulo="Seu CPF" inputMode="numeric" value={f.cpf} onChange={(e) => setF({ ...f, cpf: mascaraCpf(e.target.value) })} />}
        <Campo rotulo="CEP" inputMode="numeric" value={f.cep} onChange={(e) => setF({ ...f, cep: mascaraCep(e.target.value) })} onBlur={(e) => buscarCep(e.target.value)} />
        <Campo className="sm:col-span-2" rotulo="Endereço e número" value={f.logradouro} onChange={(e) => setF({ ...f, logradouro: e.target.value })} />
        <Campo rotulo="Complemento" value={f.complemento} onChange={(e) => setF({ ...f, complemento: e.target.value })} />
        <div className="grid grid-cols-[1fr_5rem] gap-3">
          <Campo rotulo="Cidade" value={f.cidade} onChange={(e) => setF({ ...f, cidade: e.target.value })} />
          <Campo rotulo="UF" value={f.uf} maxLength={2} onChange={(e) => setF({ ...f, uf: e.target.value.toUpperCase() })} />
        </div>
      </div>
      <Botao variante="destaque" tamanho="lg" icone={FileText} onClick={gerar} carregando={gerando} disabled={!okEndereco || (c.precisaCpf && f.cpf.replace(/\D/g, "").length !== 11)}>Gerar boleto</Botao>
    </div>
  );
};

const CartaoAvulso = ({ codigo }) => {
  const avisar = useAviso();
  const [indo, setIndo] = useState(false);
  const ir = async () => {
    setIndo(true);
    try { window.location.href = (await api.post(`/publico/cobrancas/${codigo}/cartao`)).url; } catch (e) { avisar(e.message, "erro"); setIndo(false); }
  };
  return (
    <div className="space-y-3">
      <p className="text-[0.8125rem] text-slate-600">Você vai para a página segura da SumUp para digitar o cartão e depois volta para cá.</p>
      <Botao variante="destaque" tamanho="lg" icone={CreditCard} onClick={ir} carregando={indo}>Pagar com cartão</Botao>
    </div>
  );
};

// Cartão salvo para a cobrança mensal: formulário da SumUp dentro da página.
const CartaoRecorrente = ({ codigo, c, aoPagar }) => {
  const avisar = useAviso();
  const [etapa, setEtapa] = useState("inicio");
  const [erro, setErro] = useState("");
  const checkoutRef = useRef(null);
  const abrir = async () => {
    setErro("");
    setEtapa("carregando");
    try {
      const [SumUpCard, { checkoutId }] = await Promise.all([carregarSdk(), api.post(`/publico/cobrancas/${codigo}/cartao-salvo`)]);
      checkoutRef.current = checkoutId;
      setEtapa("formulario");
      SumUpCard.mount({
        id: "sumup-card",
        checkoutId,
        locale: "pt-BR",
        onResponse: async (tipo) => {
          if (tipo === "success") {
            setEtapa("concluindo");
            try {
              await api.post(`/publico/cobrancas/${codigo}/cartao-salvo/concluir`, { checkoutId: checkoutRef.current });
              aoPagar();
            } catch (e) { setErro(e.message); setEtapa("inicio"); }
          } else if (tipo === "error" || tipo === "fail") {
            setErro("O cartão não foi aceito. Confira os dados ou use outro cartão.");
          }
        },
      });
    } catch (e) {
      setErro(e.message);
      setEtapa("inicio");
      avisar(e.message, "erro");
    }
  };
  return (
    <div className="space-y-4">
      <p className="text-[0.8125rem] text-slate-600">
        Cadastre seu cartão de crédito: cobramos {dinheiro(c.valorCentavos)} agora e o mesmo valor todo mês, automaticamente. Não ocupa o limite do cartão e você cancela quando quiser.
        Para validar o cartão, a SumUp faz uma verificação de R$ 1,00.
      </p>
      {etapa === "inicio" && <Botao variante="destaque" tamanho="lg" icone={CreditCard} onClick={abrir}>Cadastrar cartão e pagar</Botao>}
      {etapa === "carregando" && <Aguardando texto="Abrindo o formulário seguro…" />}
      {etapa === "concluindo" && <Aguardando texto="Cartão salvo. Cobrando a primeira mensalidade…" />}
      <div id="sumup-card" className={cx(etapa !== "formulario" && "hidden")} />
      {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-[0.8125rem] text-red-700" role="alert">{erro}</p>}
    </div>
  );
};

const Pagar = () => {
  const { codigo } = useParams();
  const [params] = useSearchParams();
  const [c, setC] = useState(null);
  const [erro, setErro] = useState("");
  const [metodo, setMetodo] = useState(null);

  // Só a primeira carga mostra erro; nas conferências seguintes, uma falha de
  // rede passageira é ignorada (o Pix continua na tela).
  const carregou = useRef(false);
  const carregar = useCallback(() => api.get(`/publico/cobrancas/${codigo}`)
    .then((d) => { carregou.current = true; setErro(""); setC(d); })
    .catch((e) => { if (!carregou.current) setErro(e.message); }), [codigo]);
  useEffect(() => { carregar(); }, [carregar]);
  useEffect(() => { const antes = document.title; document.title = "Pagamento · Mentoria Aprova"; return () => { document.title = antes; }; }, []);
  useEffect(() => {
    if (c && !metodo) setMetodo(c.salvarCartao ? "recorrente" : c.pix ? "pix" : c.boleto ? "boleto" : c.metodos.pix ? "pix" : c.metodos.boleto ? "boleto" : "cartao");
  }, [c, metodo]);
  // Enquanto espera Pix/boleto/retorno do cartão, confere a cada 5 s.
  const esperando = c?.status === "pendente" && (c.pix || c.boleto || params.get("retorno"));
  useEffect(() => {
    if (!esperando) return undefined;
    const t = setInterval(carregar, 5000);
    return () => clearInterval(t);
  }, [esperando, carregar]);

  return (
    <div className="min-h-dvh bg-[#f6f7f9]">
      <header className="bg-marinho-900">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link to="/planos" className="flex items-center gap-2.5">
            <img src="/icone.png" alt="" className="size-8 rounded-md bg-white p-0.5" width="32" height="32" />
            <span className="text-sm font-bold tracking-wide text-white">MENTORIA <span className="text-ouro-300">APROVA</span></span>
          </Link>
          <span className="flex items-center gap-1.5 text-[0.75rem] text-marinho-200"><Lock className="size-3.5" aria-hidden /> Pagamento seguro</span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        {erro ? <Cartao><Vazio titulo="Cobrança não encontrada" descricao={erro} /></Cartao>
          : !c ? <Esqueleto className="h-80" />
          : c.status === "paga" ? (
            <Cartao className="p-8 text-center">
              <Aprovinho humor="radiante" reacao="comemorar" tamanho={110} className="mx-auto" />
              <h1 className="mt-4 text-xl font-semibold text-marinho-900">Pagamento confirmado!</h1>
              <p className="mt-1 text-[0.875rem] text-slate-600">{c.nome ? `${c.nome}, seu` : "Seu"} acesso está liberado{c.validoAte ? ` até ${data(c.validoAte)}` : ""}. Bons estudos!</p>
              <Link to="/aluno" className="mt-5 inline-flex h-11 items-center rounded-md bg-ouro-400 px-5 text-sm font-semibold text-marinho-950 hover:bg-ouro-300">Ir para a plataforma</Link>
            </Cartao>
          ) : c.status !== "pendente" ? (
            <Cartao><Vazio titulo="Esta cobrança não está mais disponível" descricao="Entre na plataforma e use o botão Pagar em Assinatura para gerar uma nova." /></Cartao>
          ) : (
            <div className="space-y-4">
              <Cartao className="p-5">
                <p className="text-[0.75rem] text-slate-500">{c.nome ? `Olá, ${c.nome}!` : "Olá!"} Você está pagando:</p>
                <p className="mt-1 text-[0.9375rem] font-semibold text-marinho-900">{c.descricao}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-marinho-900">{dinheiro(c.valorCentavos)}{c.salvarCartao && <span className="text-[0.8125rem] font-normal text-slate-500"> por mês</span>}</p>
                {c.venceEm && <p className="text-[0.75rem] text-slate-500">Vencimento: {data(c.venceEm)}</p>}
              </Cartao>
              <Cartao className="space-y-4 p-5">
                {!c.salvarCartao && (
                  <Segmentos rotulo="Forma de pagamento" valor={metodo} onChange={setMetodo} opcoes={[
                    ...(c.metodos.pix ? [{ valor: "pix", rotulo: "Pix" }] : []),
                    ...(c.metodos.boleto ? [{ valor: "boleto", rotulo: "Boleto" }] : []),
                    ...(c.metodos.cartao ? [{ valor: "cartao", rotulo: "Cartão" }] : []),
                  ]} />
                )}
                {params.get("retorno") && metodo === "cartao" && <Aguardando texto="Conferindo o pagamento do cartão…" />}
                {metodo === "pix" && <Pix codigo={codigo} c={c} aoGerar={(pix) => setC({ ...c, pix })} />}
                {metodo === "boleto" && <Boleto codigo={codigo} c={c} aoGerar={(boleto) => setC({ ...c, boleto })} />}
                {metodo === "cartao" && <CartaoAvulso codigo={codigo} />}
                {metodo === "recorrente" && <CartaoRecorrente codigo={codigo} c={c} aoPagar={carregar} />}
              </Cartao>
              <p className="flex items-center gap-1.5 text-[0.75rem] text-slate-500"><ShieldCheck className="size-4 text-emerald-500" aria-hidden /> Pagamento processado pela SumUp. Seu acesso é liberado automaticamente quando o pagamento é confirmado.</p>
            </div>
          )}
      </main>
    </div>
  );
};

export default Pagar;
