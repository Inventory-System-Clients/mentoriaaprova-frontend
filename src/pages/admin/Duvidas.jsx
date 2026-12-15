import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Archive, MessageCircleQuestion, PlayCircle, Send } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { AreaTexto, Botao, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Iniciais, Segmentos, Vazio, useAviso } from "../../components/ui";
import { dataHora, relativo } from "../../utils/formato";

const ItemDuvida = ({ d, aoMudar }) => {
  const avisar = useAviso();
  const [resposta, setResposta] = useState(d.resposta || "");
  const [enviando, setEnviando] = useState(null);
  const responder = async () => {
    setEnviando("responder");
    try {
      await api.post(`/admin/duvidas/${d.id}/responder`, { resposta });
      avisar("Resposta enviada. O aluno foi avisado.");
      aoMudar();
    } catch (e) { avisar(e.message, "erro"); } finally { setEnviando(null); }
  };
  const arquivar = async () => {
    setEnviando("arquivar");
    try { await api.post(`/admin/duvidas/${d.id}/arquivar`); aoMudar(); } catch (e) { avisar(e.message, "erro"); } finally { setEnviando(null); }
  };
  return (
    <Cartao className="p-4">
      <div className="flex items-start gap-3">
        <Iniciais nome={d.Usuario?.nome} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 text-[0.8125rem]">
            <Link to={`/admin/alunos/${d.usuarioId}`} className="font-semibold text-marinho-900 hover:underline">{d.Usuario?.nome || "Aluno"}</Link>
            <span className="text-[0.7188rem] text-slate-400" title={dataHora(d.createdAt)}>{relativo(d.createdAt)}</span>
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[0.7188rem] text-slate-500">
            {d.Aula && <span className="inline-flex items-center gap-1"><PlayCircle className="size-3" aria-hidden />{d.Aula.titulo}</span>}
            {d.Mentoria && <span>· {d.Mentoria.nome}</span>}
          </p>
          <p className="mt-2 whitespace-pre-line text-[0.875rem] leading-relaxed text-slate-800">{d.texto}</p>
          {d.status === "respondida" && d.resposta && (
            <div className="mt-3 rounded-lg bg-emerald-50/70 px-3 py-2 text-[0.8125rem] ring-1 ring-emerald-100">
              <p className="text-[0.6875rem] font-medium text-emerald-700">Respondida por {d.respondente?.nome || "equipe"} · {relativo(d.respondidaEm)}</p>
              <p className="mt-1 whitespace-pre-line text-slate-700">{d.resposta}</p>
            </div>
          )}
          {d.status === "aberta" && (
            <div className="mt-3 space-y-2">
              <AreaTexto rotulo="Resposta" rows={3} value={resposta} onChange={(e) => setResposta(e.target.value)} placeholder="Explique com calma; o aluno recebe um aviso na plataforma e no WhatsApp."
                onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && resposta.trim() && !enviando) responder(); }} />
              <div className="flex flex-wrap justify-end gap-2">
                <Botao tamanho="sm" variante="fantasma" icone={Archive} onClick={arquivar} carregando={enviando === "arquivar"}>Arquivar</Botao>
                <Botao tamanho="sm" icone={Send} onClick={responder} carregando={enviando === "responder"} disabled={!resposta.trim()}>Responder</Botao>
              </div>
            </div>
          )}
        </div>
      </div>
    </Cartao>
  );
};

const Duvidas = () => {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "aberta";
  const { dados, erro, carregando, recarregar } = useApi(`/admin/duvidas?status=${status}`, { manterAnterior: true });
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Dúvidas dos alunos" descricao="Perguntas enviadas nas aulas. Ao responder, o aluno é avisado na plataforma e, se o WhatsApp estiver ligado, pelo Aprovinho." />
      <Segmentos rotulo="Situação" valor={status} onChange={(v) => setParams(v === "aberta" ? {} : { status: v }, { replace: true })} opcoes={[
        { valor: "aberta", rotulo: "Sem resposta", contagem: status === "aberta" ? dados.total : undefined },
        { valor: "respondida", rotulo: "Respondidas" },
        { valor: "arquivada", rotulo: "Arquivadas" },
      ]} />
      {dados.itens.length === 0 ? (
        <Cartao><Vazio icone={MessageCircleQuestion} titulo={status === "aberta" ? "Nenhuma dúvida esperando resposta" : "Nada por aqui"} descricao={status === "aberta" ? "Quando um aluno perguntar algo numa aula, aparece aqui." : undefined} /></Cartao>
      ) : (
        <div className="space-y-3">{dados.itens.map((d) => <ItemDuvida key={`${d.id}-${d.status}`} d={d} aoMudar={recarregar} />)}</div>
      )}
    </div>
  );
};

export default Duvidas;
