import { useState } from "react";
import { Settings2 } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { Alternador, Botao, Campo, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Modal, Selo, useAviso } from "../../components/ui";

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

const Mentorias = () => {
  const { dados, erro, carregando, recarregar } = useApi("/admin/mentorias");
  const { dados: config } = useApi("/admin/configuracoes");
  const [editando, setEditando] = useState(null);
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Mentorias e regras" descricao="A estrutura (metas, disciplinas e etapas) ainda vem do sistema antigo pela sincronização. Aqui você define as regras de aprovação de cada mentoria." />
      <Cartao>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
              <tr><th className="px-4 py-2">Mentoria</th><th className="px-3 py-2.5 text-right">Alunos</th><th className="px-3 py-2.5 text-right">Metas</th><th className="px-3 py-2.5 text-right">Etapas</th><th className="px-3 py-2.5">Regras</th><th className="px-3 py-2.5" /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dados.map((m) => {
                const proprias = Object.keys(m.regras || {}).length;
                return (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5"><p className="font-medium text-marinho-900">{m.nome}</p><p className="text-xs text-slate-500">{[m.banca, m.cargo].filter(Boolean).join(" · ") || "—"}</p></td>
                    <td className="px-3 py-3 text-right">{m.alunos}</td>
                    <td className="px-3 py-3 text-right">{m.metas}</td>
                    <td className="px-3 py-3 text-right">{m.ciclos}</td>
                    <td className="px-3 py-3">{proprias ? <Selo tom="ouro">{proprias} regra(s) própria(s)</Selo> : <Selo>Padrão</Selo>}</td>
                    <td className="px-3 py-3 text-right"><Botao tamanho="sm" variante="secundario" icone={Settings2} onClick={() => setEditando(m)} disabled={!config}>Regras</Botao></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Cartao>
      {editando && config && <EditorRegras mentoria={editando} global={config.progressao} aoFechar={() => setEditando(null)} aoSalvar={() => { setEditando(null); recarregar(); }} />}
    </div>
  );
};

export default Mentorias;
