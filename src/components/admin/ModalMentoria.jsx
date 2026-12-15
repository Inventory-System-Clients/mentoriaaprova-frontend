import { useState } from "react";
import { api } from "../../api/cliente";
import { AreaTexto, Botao, Campo, Modal, Selecao, useAviso } from "../ui";

export const STATUS_MENTORIA = {
  ativa: ["sucesso", "Publicada"],
  rascunho: ["alerta", "Rascunho"],
  inativa: ["neutro", "Inativa"],
};

// Criar uma mentoria do zero ou editar nome, banca, cargo, descrição, imagem e situação.
const ModalMentoria = ({ mentoria, aoFechar, aoSalvar }) => {
  const avisar = useAviso();
  const nova = !mentoria;
  const [f, setF] = useState({
    nome: mentoria?.nome || "",
    banca: mentoria?.banca || "",
    cargo: mentoria?.cargo || "",
    descricao: mentoria?.descricao || "",
    imagemUrl: mentoria?.imagemUrl || "",
    status: mentoria?.status && STATUS_MENTORIA[mentoria.status] ? mentoria.status : "rascunho",
  });
  const [salvando, setSalvando] = useState(false);
  const [erros, setErros] = useState({});
  const mudar = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const salvar = async () => {
    setSalvando(true);
    setErros({});
    try {
      const r = nova ? await api.post("/admin/mentorias", f) : await api.put(`/admin/mentorias/${mentoria.id}`, f);
      avisar(nova ? "Mentoria criada. Agora monte as metas e as etapas." : "Mentoria atualizada.");
      aoSalvar(r);
    } catch (e) {
      setErros(e.detalhes || {});
      avisar(e.message, "erro");
    } finally { setSalvando(false); }
  };
  const erro = (k) => erros[k]?.[0];
  return (
    <Modal aberto aoFechar={aoFechar} titulo={nova ? "Nova mentoria" : "Editar mentoria"} largura="max-w-2xl"
      rodape={<><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao onClick={salvar} carregando={salvando} disabled={f.nome.trim().length < 3}>{nova ? "Criar mentoria" : "Salvar"}</Botao></>}>
      <div className="space-y-4">
        <Campo rotulo="Nome" value={f.nome} onChange={mudar("nome")} placeholder="Ex.: Guarda Municipal de Fortaleza" erro={erro("nome")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Banca (opcional)" value={f.banca} onChange={mudar("banca")} placeholder="Ex.: Cebraspe" />
          <Campo rotulo="Cargo (opcional)" value={f.cargo} onChange={mudar("cargo")} placeholder="Ex.: Agente" />
        </div>
        <AreaTexto rotulo="Descrição" rows={4} value={f.descricao} onChange={mudar("descricao")} ajuda="Aparece para o aluno na trilha e na lista de mentorias para assinar." />
        <Campo rotulo="Imagem (link, opcional)" value={f.imagemUrl} onChange={mudar("imagemUrl")} placeholder="https://…" erro={erro("imagemUrl")} />
        <Selecao rotulo="Situação" value={f.status} onChange={mudar("status")}
          ajuda={f.status === "rascunho" ? "Rascunho: só a equipe vê. Publique quando a trilha estiver pronta." : f.status === "ativa" ? "Publicada: entra nos planos que liberam todas as mentorias e aparece para assinar." : "Inativa: sai da venda; quem já tem matrícula continua vendo."}>
          {Object.entries(STATUS_MENTORIA).map(([v, [, r]]) => <option key={v} value={v}>{r}</option>)}
        </Selecao>
      </div>
    </Modal>
  );
};

export default ModalMentoria;
