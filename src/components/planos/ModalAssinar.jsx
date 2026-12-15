import { useState } from "react";
import { api } from "../../api/cliente";
import { Botao, Campo, Modal, useAviso } from "../ui";
import { descreverOpcao } from "./Planos";
import { dinheiro } from "../../utils/formato";

// Último passo da compra feita pelo aluno logado: cupom e ir para o pagamento.
// Usado na tela Assinatura e em "Mentorias para assinar".
const ModalAssinar = ({ escolha, aoFechar }) => {
  const avisar = useAviso();
  const [cupom, setCupom] = useState("");
  const [simulacao, setSimulacao] = useState(null);
  const [processando, setProcessando] = useState(false);
  if (!escolha) return null;
  const opcao = descreverOpcao(escolha.opcao, escolha.plano);
  const aplicarCupom = async () => {
    try { setSimulacao(await api.post("/aluno/planos/simular", { planoId: escolha.plano.id, forma: escolha.opcao.forma, cupom })); } catch (e) { setSimulacao(null); avisar(e.message, "erro"); }
  };
  const assinar = async () => {
    setProcessando(true);
    try {
      const r = await api.post("/aluno/assinaturas", { planoId: escolha.plano.id, forma: escolha.opcao.forma, cupom: simulacao?.cupom || undefined });
      window.location.href = r.checkoutUrl;
    } catch (e) { avisar(e.message, "erro"); setProcessando(false); }
  };
  return (
    <Modal aberto aoFechar={aoFechar} titulo={escolha.plano.nome}
      rodape={<><Botao variante="secundario" onClick={aoFechar}>Voltar</Botao><Botao variante="destaque" onClick={assinar} carregando={processando}>Ir para o pagamento</Botao></>}>
      <p className="text-sm text-slate-600">{opcao.titulo}: {opcao.detalhe}.</p>
      <div className="mt-4 flex items-end gap-2">
        <Campo className="flex-1" rotulo="Cupom de desconto" value={cupom} onChange={(e) => { setCupom(e.target.value.toUpperCase()); setSimulacao(null); }} />
        <Botao variante="secundario" onClick={aplicarCupom} disabled={!cupom}>Aplicar</Botao>
      </div>
      <p className="mt-4 text-sm">
        Total: <strong>{dinheiro(simulacao?.valorCentavos ?? escolha.opcao.valorCentavos)}</strong>
        {escolha.opcao.forma === "cartao_recorrente" ? " por cobrança" : ""}
        {simulacao?.cupom && <span className="ml-2 text-emerald-600">cupom {simulacao.cupom} aplicado</span>}
      </p>
    </Modal>
  );
};

export default ModalAssinar;
