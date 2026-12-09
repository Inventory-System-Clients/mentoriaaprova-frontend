import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, CreditCard, Receipt } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { Botao, Campo, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Modal, Selo, Vazio, cx, useAviso } from "../../components/ui";
import { data, dinheiro } from "../../utils/formato";

const STATUS = { ativa: ["sucesso", "Ativa"], pendente: ["alerta", "Aguardando pagamento"], inadimplente: ["perigo", "Pagamento pendente"], cancelada: ["neutro", "Cancelada"], pausada: ["alerta", "Pausada"] };
const PAG = { approved: ["sucesso", "Aprovado"], pending: ["alerta", "Pendente"], in_process: ["alerta", "Em análise"], rejected: ["perigo", "Recusado"], refunded: ["neutro", "Estornado"], cancelled: ["neutro", "Cancelado"] };
const periodo = (m) => (m === 1 ? "mês" : m === 12 ? "ano" : `${m} meses`);

const Assinatura = () => {
  const avisar = useAviso();
  const [params] = useSearchParams();
  const { dados: minha, erro, carregando, recarregar } = useApi("/aluno/assinatura");
  const { dados: planos } = useApi("/aluno/planos");
  const [escolhido, setEscolhido] = useState(null);
  const [cupom, setCupom] = useState("");
  const [simulacao, setSimulacao] = useState(null);
  const [processando, setProcessando] = useState(false);
  const [cancelar, setCancelar] = useState(null);

  if (carregando && !minha) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const ativa = minha.assinaturas.find((a) => a.status === "ativa");

  const aplicarCupom = async () => {
    try {
      setSimulacao(await api.post("/aluno/planos/simular", { planoId: escolhido.id, cupom }));
    } catch (e) { setSimulacao(null); avisar(e.message, "erro"); }
  };

  const assinar = async () => {
    setProcessando(true);
    try {
      const r = await api.post("/aluno/assinaturas", { planoId: escolhido.id, cupom: simulacao?.cupom || undefined });
      // Pagamento no ambiente seguro do Mercado Pago; a liberação vem pela confirmação do próprio Mercado Pago.
      window.location.href = r.checkoutUrl;
    } catch (e) { avisar(e.message, "erro"); setProcessando(false); }
  };

  const confirmarCancelamento = async () => {
    setProcessando(true);
    try {
      await api.post(`/aluno/assinaturas/${cancelar.id}/cancelar`);
      avisar("Assinatura cancelada. Seu acesso continua até o fim do período pago.");
      setCancelar(null);
      recarregar();
    } catch (e) { avisar(e.message, "erro"); } finally { setProcessando(false); }
  };

  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Assinatura" descricao="Seu plano, suas cobranças e seus recibos." />
      {params.get("retorno") && (
        <Cartao className="bg-marinho-50 p-3 text-[0.8125rem] text-marinho-800">Recebemos seu retorno do Mercado Pago. Assim que o pagamento for confirmado por eles, seu acesso é liberado automaticamente (geralmente em minutos).</Cartao>
      )}

      {minha.assinaturas.length > 0 && (
        <Cartao>
          <CabecalhoCartao titulo="Minhas assinaturas" icone={CreditCard} />
          <ul className="divide-y divide-slate-100">
            {minha.assinaturas.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[0.8125rem] font-semibold text-marinho-900">{a.Plano?.nome}</p>
                  <p className="text-[0.75rem] text-slate-500">{dinheiro(a.valorCentavos)} / {periodo(a.Plano?.frequenciaMeses)}{a.proximaCobranca && a.status === "ativa" ? ` · próxima cobrança em ${data(a.proximaCobranca)}` : ""}</p>
                </div>
                <Selo tom={STATUS[a.status]?.[0]}>{STATUS[a.status]?.[1] || a.status}</Selo>
                {a.status === "pendente" && a.checkoutUrl && <a href={a.checkoutUrl}><Botao tamanho="sm" variante="destaque">Concluir pagamento</Botao></a>}
                {a.status === "ativa" && <Botao tamanho="sm" variante="fantasma" onClick={() => setCancelar(a)}>Cancelar</Botao>}
              </li>
            ))}
          </ul>
        </Cartao>
      )}

      {!ativa && (
        <section aria-label="Planos">
          <h2 className="mb-3 text-[0.8125rem] font-semibold text-marinho-900">Escolha seu plano</h2>
          {!planos?.length ? (
            <Cartao><Vazio icone={CreditCard} titulo="Planos em breve" descricao="A contratação online ainda não foi aberta. Fale com a equipe para se matricular." /></Cartao>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {(() => {
                const mensal = (p) => p.valorCentavos / p.frequenciaMeses;
                const base = Math.max(...planos.map(mensal));
                const melhor = planos.length > 1 ? planos.reduce((a, b) => (mensal(b) < mensal(a) ? b : a)) : null;
                return planos.map((p) => {
                  const economia = base > 0 ? Math.round((1 - mensal(p) / base) * 100) : 0;
                  const destaque = melhor?.id === p.id && economia > 0;
                  return (
                    <Cartao key={p.id} className={cx("relative flex flex-col p-5", destaque && "ring-2 ring-ouro-400")}>
                      {destaque && <span className="absolute -top-2.5 left-4 rounded bg-ouro-400 px-1.5 py-0.5 text-[0.6562rem] font-semibold text-marinho-950">Melhor custo</span>}
                      <p className="text-[0.8125rem] font-semibold text-marinho-900">{p.nome}</p>
                      <p className="mt-2"><span className="text-2xl font-semibold tracking-tight text-marinho-900">{dinheiro(p.valorCentavos)}</span><span className="text-[0.7812rem] text-slate-500"> / {periodo(p.frequenciaMeses)}</span></p>
                      {p.frequenciaMeses > 1 && <p className="text-[0.75rem] text-slate-500">{dinheiro(mensal(p))}/mês{economia > 0 && <span className="font-medium text-emerald-600"> · economize {economia}%</span>}</p>}
                      {p.descricao && <p className="mt-2 text-[0.8125rem] text-slate-600">{p.descricao}</p>}
                      <ul className="mt-3 flex-1 space-y-1.5">
                        {p.beneficios.map((b) => <li key={b} className="flex gap-2 text-[0.8125rem] text-slate-700"><Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" aria-hidden />{b}</li>)}
                      </ul>
                      <Botao className="mt-5 w-full" variante={destaque ? "destaque" : "primario"} onClick={() => { setEscolhido(p); setSimulacao(null); setCupom(""); }}>Assinar</Botao>
                    </Cartao>
                  );
                });
              })()}
            </div>
          )}
        </section>
      )}

      <Cartao>
        <CabecalhoCartao titulo="Pagamentos" icone={Receipt} />
        {minha.pagamentos.length === 0 ? <p className="px-4 py-3 text-sm text-slate-500">Nenhum pagamento registrado.</p> : (
          <ul className="divide-y divide-slate-100">
            {minha.pagamentos.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-2 text-[0.8125rem]">
                <div><p className="font-medium text-slate-800">{dinheiro(p.valorCentavos)}</p><p className="text-xs text-slate-500">{data(p.pagoEm || p.createdAt)} · {p.metodo || "—"} · código {p.provedorId}</p></div>
                <Selo tom={PAG[p.status]?.[0]}>{PAG[p.status]?.[1] || p.status}</Selo>
              </li>
            ))}
          </ul>
        )}
      </Cartao>

      <Modal aberto={Boolean(escolhido)} aoFechar={() => setEscolhido(null)} titulo={`Assinar ${escolhido?.nome || ""}`}
        rodape={<><Botao variante="secundario" onClick={() => setEscolhido(null)}>Voltar</Botao><Botao variante="destaque" onClick={assinar} carregando={processando}>Ir para o pagamento</Botao></>}>
        <p className="text-sm text-slate-600">Você será levado ao ambiente seguro do Mercado Pago (cartão de crédito com renovação automática).</p>
        <div className="mt-4 flex items-end gap-2">
          <Campo className="flex-1" rotulo="Cupom de desconto" value={cupom} onChange={(e) => setCupom(e.target.value.toUpperCase())} />
          <Botao variante="secundario" onClick={aplicarCupom} disabled={!cupom}>Aplicar</Botao>
        </div>
        <p className="mt-4 text-sm">
          Total: <strong>{dinheiro(simulacao?.valorCentavos ?? escolhido?.valorCentavos)}</strong> / {periodo(escolhido?.frequenciaMeses)}
          {simulacao?.cupom && <span className="ml-2 text-emerald-600">cupom {simulacao.cupom} aplicado</span>}
        </p>
      </Modal>

      <Modal aberto={Boolean(cancelar)} aoFechar={() => setCancelar(null)} titulo="Cancelar assinatura?"
        rodape={<><Botao variante="secundario" onClick={() => setCancelar(null)}>Manter</Botao><Botao variante="perigo" onClick={confirmarCancelamento} carregando={processando}>Cancelar assinatura</Botao></>}>
        <p className="text-sm text-slate-600">Não haverá novas cobranças. Seu acesso continua até o fim do período já pago.</p>
      </Modal>
    </div>
  );
};

export default Assinatura;
