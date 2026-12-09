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
      <CabecalhoPagina titulo="Mentorias e regras" descricao="Metas, disciplinas e etapas vêm do sistema antigo pela sincronização. Aqui ficam as regras de aprovação de cada mentoria." />
      <Cartao>
        <ul className="divide-y divide-slate-100">
          {dados.map((m) => {
            const proprias = Object.keys(m.regras || {}).length;
            return (
              <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-2.5 hover:bg-slate-50">
                <div className="min-w-0 flex-1 basis-60">
                  <p className="truncate text-[0.8125rem] font-medium text-marinho-900">{m.nome}</p>
                  <p className="truncate text-[0.7188rem] text-slate-500">{[m.banca, m.cargo].filter(Boolean).join(" · ") || "—"}</p>
                </div>
                <dl className="flex gap-4 text-[0.75rem] text-slate-500">
                  <div><dt className="sr-only">Alunos</dt><dd><strong className="font-semibold tabular-nums text-marinho-900">{m.alunos}</strong> alunos</dd></div>
                  <div><dt className="sr-only">Metas</dt><dd><strong className="font-semibold tabular-nums text-marinho-900">{m.metas}</strong> metas</dd></div>
                  <div><dt className="sr-only">Etapas</dt><dd><strong className="font-semibold tabular-nums text-marinho-900">{m.ciclos}</strong> etapas</dd></div>
                </dl>
                <div className="flex items-center gap-2">
                  {proprias ? <Selo tom="ouro">{proprias} regra(s) própria(s)</Selo> : <Selo>Regras padrão</Selo>}
                  <Botao tamanho="sm" variante="secundario" icone={Settings2} onClick={() => setEditando(m)} disabled={!config}>Regras</Botao>
                </div>
              </li>
            );
          })}
        </ul>
      </Cartao>
      {editando && config && <EditorRegras mentoria={editando} global={config.progressao} aoFechar={() => setEditando(null)} aoSalvar={() => { setEditando(null); recarregar(); }} />}
    </div>
  );
};

export default Mentorias;
