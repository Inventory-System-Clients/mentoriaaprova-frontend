import { useState } from "react";
import { Flag } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { Botao, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Modal, Vazio, useAviso, cx } from "../../components/ui";
import { sanitizar } from "../../utils/html";
import { dataHora } from "../../utils/formato";

const MOTIVOS = { gabarito: "Gabarito errado", enunciado: "Enunciado com erro", desatualizada: "Desatualizada", outro: "Outro" };

const Reportes = () => {
  const avisar = useAviso();
  const [status, setStatus] = useState("pendente");
  const [questao, setQuestao] = useState(null);
  const { dados, erro, carregando, recarregar } = useApi(`/admin/reportes?status=${status}`, { manterAnterior: true });
  const abrir = async (id) => { try { setQuestao(await api.get(`/admin/questoes/${id}`)); } catch (e) { avisar(e.message, "erro"); } };
  const mudar = async (r, novo) => { try { await api.put(`/admin/reportes/${r.id}`, { status: novo }); recarregar(); } catch (e) { avisar(e.message, "erro"); } };
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Questões reportadas" descricao="Problemas apontados pelos alunos durante as avaliações. A correção da questão em si ainda é feita no banco de questões do sistema antigo." />
      <div className="flex gap-2">
        {["pendente", "analise", "corrigido", "descartado"].map((s) => (
          <button key={s} type="button" onClick={() => setStatus(s)} className={cx("rounded-full px-3 py-1.5 text-sm font-medium capitalize", status === s ? "bg-marinho-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200")}>{s === "analise" ? "Em análise" : s}</button>
        ))}
      </div>
      <Cartao>
        {dados.itens.length === 0 ? <Vazio icone={Flag} titulo="Nada por aqui" /> : (
          <ul className="divide-y divide-slate-100">
            {dados.itens.map((r) => (
              <li key={r.id} className="flex flex-wrap items-start gap-3 px-4 py-2.5 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-800">{MOTIVOS[r.motivo] || r.motivo} · <button type="button" className="text-marinho-700 hover:underline" onClick={() => abrir(r.questaoId)}>questão #{r.questaoId}</button></p>
                  <p className="mt-0.5 whitespace-pre-wrap text-slate-600">{r.texto}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{dataHora(r.createdAt)}</p>
                </div>
                <div className="flex gap-1">
                  {status !== "analise" && <Botao tamanho="sm" variante="secundario" onClick={() => mudar(r, "analise")}>Em análise</Botao>}
                  <Botao tamanho="sm" variante="secundario" onClick={() => mudar(r, "corrigido")}>Corrigido</Botao>
                  <Botao tamanho="sm" variante="fantasma" onClick={() => mudar(r, "descartado")}>Descartar</Botao>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Cartao>
      <Modal aberto={Boolean(questao)} aoFechar={() => setQuestao(null)} titulo={`Questão #${questao?.id} · código ${questao?.codigo || "—"}`} largura="max-w-2xl">
        {questao && (
          <div className="space-y-3 text-sm">
            <div className="conteudo-html" dangerouslySetInnerHTML={{ __html: sanitizar(questao.enunciado) }} />
            <ul className="space-y-1">{Object.entries(questao.alternativas).map(([k, v]) => <li key={k} className={cx("rounded p-2", k === questao.respostaCorreta ? "bg-emerald-50 font-medium" : "bg-slate-50")}><strong className="uppercase">{k}</strong> <span dangerouslySetInnerHTML={{ __html: sanitizar(v) }} /></li>)}</ul>
            <p className="text-xs text-slate-500">Gabarito: <strong>{questao.respostaCorreta}</strong> · {questao.banca} · {questao.ano}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Reportes;
