import { useState } from "react";
import { api } from "../../api/cliente";
import { Alternador, Botao, Campo, Modal, useAviso } from "../ui";

// Regras próprias por mentoria (sobrepõem as globais). Vazio = herda o global.
const CAMPOS = [
  { chave: "percentualMinimoAvaliacao", rotulo: "Nota mínima para aprovar a etapa (%)" },
  { chave: "percentualConclusaoMeta", rotulo: "Etapas aprovadas para liberar a próxima meta (%)" },
  { chave: "maxTentativas", rotulo: "Máximo de tentativas por etapa (0 = ilimitado)" },
  { chave: "esperaEntreTentativasHoras", rotulo: "Espera entre tentativas (horas)" },
  { chave: "segundosPorQuestao", rotulo: "Cronômetro: segundos por questão (0 = sem cronômetro)" },
];

const EditorRegras = ({ mentoria, global, aoFechar, aoSalvar }) => {
  const avisar = useAviso();
  const [r, setR] = useState(() => ({ ...mentoria.regras }));
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    const limpo = Object.fromEntries(Object.entries(r).filter(([, v]) => v !== "" && v !== null && v !== undefined).map(([k, v]) => [k, typeof v === "boolean" ? v : Number(v)]));
    setSalvando(true);
    try { await api.put(`/admin/mentorias/${mentoria.id}/regras`, limpo); avisar("Regras salvas."); aoSalvar(); } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  return (
    <Modal aberto aoFechar={aoFechar} titulo={`Regras · ${mentoria.nome}`} largura="max-w-xl"
      rodape={<><Botao variante="secundario" onClick={() => setR({})}>Usar tudo do padrão</Botao><Botao onClick={salvar} carregando={salvando}>Salvar</Botao></>}>
      <p className="mb-4 text-sm text-slate-500">Deixe em branco para usar o padrão da plataforma (entre parênteses).</p>
      <div className="space-y-4">
        {CAMPOS.map((c) => (
          <Campo key={c.chave} type="number" min="0" rotulo={`${c.rotulo} (${global[c.chave]})`} value={r[c.chave] ?? ""} onChange={(e) => setR({ ...r, [c.chave]: e.target.value })} />
        ))}
        <Alternador rotulo="Progressão livre" descricao="Todas as metas abertas, sem bloqueio." marcado={r.progressaoLivre ?? global.progressaoLivre} onChange={(v) => setR({ ...r, progressaoLivre: v })} />
        <Alternador rotulo="Exigir videoaulas antes da avaliação" marcado={r.exigirVideoaulas ?? global.exigirVideoaulas} onChange={(v) => setR({ ...r, exigirVideoaulas: v })} />
      </div>
    </Modal>
  );
};

export default EditorRegras;
