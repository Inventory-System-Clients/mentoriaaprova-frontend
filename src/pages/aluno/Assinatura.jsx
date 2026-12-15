import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertTriangle, CreditCard, Receipt } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { Botao, Campo, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Modal, Selo, Vazio, useAviso } from "../../components/ui";
import { CartaoPlano, descreverOpcao } from "../../components/planos/Planos";
import { data, dinheiro } from "../../utils/formato";

const STATUS = {
  ativa: ["sucesso", "Ativa"], pendente: ["alerta", "Aguardando pagamento"], atrasada: ["alerta", "Pagamento em atraso"],
  inadimplente: ["perigo", "Bloqueada"], cancelada: ["neutro", "Cancelada"], encerrada: ["neutro", "Encerrada"], pausada: ["alerta", "Pausada"],
};
const PAG = { approved: ["sucesso", "Aprovado"], pending: ["alerta", "Pendente"], in_process: ["alerta", "Em análise"], rejected: ["perigo", "Recusado"], refunded: ["neutro", "Estornado"], charged_back: ["neutro", "Contestado"], cancelled: ["neutro", "Cancelado"] };
const METODO = { bank_transfer: "Pix", ticket: "Boleto", credit_card: "Cartão de crédito", debit_card: "Cartão de débito", account_money: "Saldo Mercado Pago", pix: "Pix", qr_code_pix: "Pix", boleto: "Boleto", card: "Cartão de crédito", recurring: "Cartão (mensalidade)", ecom: "Cartão de crédito" };

const Assinatura = () => {
  const avisar = useAviso();
  const [params] = useSearchParams();
  const { dados: minha, erro, carregando, recarregar } = useApi("/aluno/assinatura");
  const { dados: planos } = useApi("/aluno/planos");
  const [escolha, setEscolha] = useState(null);
  const [cupom, setCupom] = useState("");
  const [simulacao, setSimulacao] = useState(null);
  const [processando, setProcessando] = useState(null);
  const [cancelar, setCancelar] = useState(null);

  if (carregando && !minha) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const vigente = minha.assinaturas.find((a) => ["ativa", "atrasada"].includes(a.status));

  const aplicarCupom = async () => {
    try { setSimulacao(await api.post("/aluno/planos/simular", { planoId: escolha.plano.id, forma: escolha.opcao.forma, cupom })); } catch (e) { setSimulacao(null); avisar(e.message, "erro"); }
  };
  const assinar = async () => {
    setProcessando("assinar");
    try {
      const r = await api.post("/aluno/assinaturas", { planoId: escolha.plano.id, forma: escolha.opcao.forma, cupom: simulacao?.cupom || undefined });
      window.location.href = r.checkoutUrl;
    } catch (e) { avisar(e.message, "erro"); setProcessando(null); }
  };
  const pagar = async (a) => {
    setProcessando(`pagar-${a.id}`);
    try {
      const r = await api.post(`/aluno/assinaturas/${a.id}/pagar`);
      if (r.checkoutUrl) window.location.href = r.checkoutUrl;
      else { avisar("Não encontramos um link de pagamento. Fale com a equipe.", "erro"); setProcessando(null); }
    } catch (e) { avisar(e.message, "erro"); setProcessando(null); }
  };
  const confirmarCancelamento = async () => {
    setProcessando("cancelar");
    try {
      await api.post(`/aluno/assinaturas/${cancelar.id}/cancelar`);
      avisar("Pronto: não haverá novas cobranças. Seu acesso continua até o fim do período pago.");
      setCancelar(null);
      recarregar();
    } catch (e) { avisar(e.message, "erro"); } finally { setProcessando(null); }
  };

  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Assinatura" descricao="Seu plano, até quando vai seu acesso e seus pagamentos." />
      {params.get("retorno") && (
        <Cartao className="bg-marinho-50 p-3 text-[0.8125rem] text-marinho-800">Recebemos seu retorno do pagamento. Assim que o pagamento for confirmado, seu acesso é liberado automaticamente. No Pix leva poucos minutos; no boleto, até 2 dias úteis.</Cartao>
      )}

      {minha.assinaturas.length > 0 && (
        <Cartao>
          <CabecalhoCartao titulo="Minhas assinaturas" icone={CreditCard} />
          <ul className="divide-y divide-slate-100">
            {minha.assinaturas.map((a) => {
              const aberta = a.Cobrancas?.[0];
              const cartao = a.forma === "cartao_recorrente";
              const emAtraso = ["atrasada", "inadimplente"].includes(a.status);
              return (
                <li key={a.id} className="space-y-2 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.875rem] font-semibold text-marinho-900">{a.Plano?.nome}</p>
                      <p className="text-[0.75rem] text-slate-500">
                        {dinheiro(a.valorCentavos)} · {cartao ? "cartão, cobrança automática" : "Pix, boleto ou cartão"}
                        {a.validoAte && ` · acesso até ${data(a.validoAte)}`}
                        {cartao && a.status === "ativa" && a.proximaCobranca && ` · próxima cobrança ${data(a.proximaCobranca)}`}
                      </p>
                    </div>
                    <Selo tom={STATUS[a.status]?.[0]}>{STATUS[a.status]?.[1] || a.status}</Selo>
                    {(a.status === "pendente" || emAtraso || (aberta && !cartao)) && !["cancelada", "encerrada"].includes(a.status) && (
                      <Botao tamanho="sm" variante="destaque" onClick={() => pagar(a)} carregando={processando === `pagar-${a.id}`}>
                        {a.status === "pendente" ? "Concluir pagamento" : cartao ? "Atualizar pagamento" : aberta?.renovacao ? "Renovar agora" : "Pagar agora"}
                      </Botao>
                    )}
                    {["ativa", "atrasada"].includes(a.status) && <Botao tamanho="sm" variante="fantasma" onClick={() => setCancelar(a)}>{cartao ? "Cancelar" : "Desligar renovação"}</Botao>}
                  </div>
                  {emAtraso && (
                    <p className="flex items-start gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-[0.75rem] text-amber-800">
                      <AlertTriangle className="mt-px size-3.5 shrink-0" aria-hidden />
                      {a.status === "atrasada" ? "Seu período venceu. Pague em até 2 dias para não perder o acesso." : "Acesso bloqueado por falta de pagamento. Pagou, volta na hora."}
                    </p>
                  )}
                  {aberta && !emAtraso && a.status === "ativa" && !cartao && (
                    <p className="text-[0.75rem] text-slate-500">Renovação de {dinheiro(aberta.valorCentavos)} disponível{aberta.venceEm ? `, vence em ${data(aberta.venceEm)}` : ""}.</p>
                  )}
                </li>
              );
            })}
          </ul>
        </Cartao>
      )}

      {!vigente && (
        <section aria-label="Planos">
          <h2 className="mb-3 text-[0.8125rem] font-semibold text-marinho-900">Escolha seu plano</h2>
          {!planos?.length ? (
            <Cartao><Vazio icone={CreditCard} titulo="Planos em breve" descricao="A contratação online ainda não foi aberta. Fale com a equipe para se matricular." /></Cartao>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {planos.map((p) => <CartaoPlano key={p.id} plano={p} onEscolher={(plano, opcao) => { setEscolha({ plano, opcao }); setSimulacao(null); setCupom(""); }} />)}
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
                <div><p className="font-medium text-slate-800">{dinheiro(p.valorCentavos)}</p><p className="text-xs text-slate-500">{data(p.pagoEm || p.createdAt)} · {METODO[p.metodo] || p.metodo || "—"} · código {p.provedorId}</p></div>
                <Selo tom={PAG[p.status]?.[0]}>{PAG[p.status]?.[1] || p.status}</Selo>
              </li>
            ))}
          </ul>
        )}
      </Cartao>

      <Modal aberto={Boolean(escolha)} aoFechar={() => setEscolha(null)} titulo={escolha?.plano.nome || ""}
        rodape={<><Botao variante="secundario" onClick={() => setEscolha(null)}>Voltar</Botao><Botao variante="destaque" onClick={assinar} carregando={processando === "assinar"}>Ir para o pagamento</Botao></>}>
        {escolha && (
          <>
            <p className="text-sm text-slate-600">{descreverOpcao(escolha.opcao, escolha.plano).titulo}: {descreverOpcao(escolha.opcao, escolha.plano).detalhe}.</p>
            <div className="mt-4 flex items-end gap-2">
              <Campo className="flex-1" rotulo="Cupom de desconto" value={cupom} onChange={(e) => { setCupom(e.target.value.toUpperCase()); setSimulacao(null); }} />
              <Botao variante="secundario" onClick={aplicarCupom} disabled={!cupom}>Aplicar</Botao>
            </div>
            <p className="mt-4 text-sm">
              Total: <strong>{dinheiro(simulacao?.valorCentavos ?? escolha.opcao.valorCentavos)}</strong>
              {escolha.opcao.forma === "cartao_recorrente" ? " por cobrança" : ""}
              {simulacao?.cupom && <span className="ml-2 text-emerald-600">cupom {simulacao.cupom} aplicado</span>}
            </p>
          </>
        )}
      </Modal>

      <Modal aberto={Boolean(cancelar)} aoFechar={() => setCancelar(null)} titulo={cancelar?.forma === "cartao_recorrente" ? "Cancelar assinatura?" : "Desligar a renovação?"}
        rodape={<><Botao variante="secundario" onClick={() => setCancelar(null)}>Manter</Botao><Botao variante="perigo" onClick={confirmarCancelamento} carregando={processando === "cancelar"}>Confirmar</Botao></>}>
        <p className="text-sm text-slate-600">Não haverá novas cobranças. Seu acesso continua até {cancelar?.validoAte ? data(cancelar.validoAte) : "o fim do período pago"}.</p>
      </Modal>
    </div>
  );
};

export default Assinatura;
