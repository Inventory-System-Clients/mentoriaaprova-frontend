import { Check, CreditCard, QrCode, Receipt, RefreshCw } from "lucide-react";
import { Cartao, cx } from "../ui";
import { dinheiro } from "../../utils/formato";

// Vitrine de planos com as formas de pagamento de cada um. Usada na página
// pública de compra e na tela Assinatura do aluno.

export const periodo = (m) => (m === 1 ? "1 mês" : m === 12 ? "1 ano" : `${m} meses`);
const cada = (m) => (m === 1 ? "por mês" : m === 12 ? "por ano" : `a cada ${m} meses`);

// Texto curto de cada forma de pagamento.
export const descreverOpcao = (o, plano) => {
  if (o.forma === "cartao_recorrente") {
    const parcelas = plano?.periodoMeses && o.frequenciaMeses === 1 && plano.periodoMeses > 1 ? plano.periodoMeses : null;
    return {
      titulo: parcelas ? `${parcelas}x de ${dinheiro(o.valorCentavos)}` : `${dinheiro(o.valorCentavos)} ${cada(o.frequenciaMeses)}`,
      detalhe: "no cartão de crédito, cobrado automaticamente (não ocupa o limite do cartão)",
      icone: RefreshCw,
    };
  }
  const metodos = [o.metodos.pix && "Pix", o.metodos.boleto && "boleto", o.metodos.cartao && (o.parcelasMax > 1 ? `cartão em até ${o.parcelasMax}x` : "cartão")].filter(Boolean);
  return {
    titulo: `${dinheiro(o.valorCentavos)} ${o.periodoMeses === 1 ? "por mês" : "à vista"}`,
    detalhe: `${metodos.join(", ").replace(/, ([^,]*)$/, " ou $1")} · ${periodo(o.periodoMeses)} de acesso`,
    icone: o.metodos.pix ? QrCode : o.metodos.boleto ? Receipt : CreditCard,
  };
};

export const CartaoPlano = ({ plano, destaque, onEscolher }) => (
  <Cartao className={cx("relative flex flex-col p-5", destaque && "ring-2 ring-ouro-400")}>
    {destaque && <span className="absolute -top-2.5 left-4 rounded bg-ouro-400 px-1.5 py-0.5 text-[0.6562rem] font-semibold text-marinho-950">Melhor custo</span>}
    <p className="text-[0.9375rem] font-semibold text-marinho-900">{plano.nome}</p>
    <p className="text-[0.75rem] text-slate-500">{periodo(plano.periodoMeses)} de acesso{plano.mentorias?.length ? ` · ${plano.mentorias.length === 1 ? plano.mentorias[0].nome : `${plano.mentorias.length} mentorias`}` : " · todas as mentorias"}</p>
    {plano.descricao && <p className="mt-2 text-[0.8125rem] text-slate-600">{plano.descricao}</p>}
    {plano.beneficios?.length > 0 && (
      <ul className="mt-3 space-y-1.5">
        {plano.beneficios.map((b) => <li key={b} className="flex gap-2 text-[0.8125rem] text-slate-700"><Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" aria-hidden />{b}</li>)}
      </ul>
    )}
    <div className="mt-4 flex-1 space-y-2">
      {plano.opcoes.map((o) => {
        const d = descreverOpcao(o, plano);
        return (
          <button key={o.forma} type="button" onClick={() => onEscolher(plano, o)}
            className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left ring-1 ring-slate-200 transition-colors hover:bg-ouro-50 hover:ring-ouro-300">
            <d.icone className="size-5 shrink-0 text-marinho-600" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-[0.9375rem] font-semibold tracking-tight text-marinho-900">{d.titulo}</span>
              <span className="block text-[0.7188rem] text-slate-500">{d.detalhe}</span>
            </span>
            <span className="text-[0.75rem] font-semibold text-marinho-700 group-hover:text-marinho-900">Escolher</span>
          </button>
        );
      })}
    </div>
  </Cartao>
);
