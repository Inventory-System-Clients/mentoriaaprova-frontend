import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Plus, Settings2 } from "lucide-react";
import { useApi, prefetch } from "../../hooks/useApi";
import { Botao, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Selo } from "../../components/ui";
import EditorRegras from "../../components/admin/EditorRegras";
import ModalMentoria, { STATUS_MENTORIA } from "../../components/admin/ModalMentoria";

const Mentorias = () => {
  const { dados, erro, carregando, recarregar } = useApi("/admin/mentorias");
  const { dados: config } = useApi("/admin/configuracoes");
  const [editando, setEditando] = useState(null);
  const [nova, setNova] = useState(false);
  const navegar = useNavigate();
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Mentorias" descricao="Clique numa mentoria para editar vídeo, metas, etapas, videoaulas, aulas ao vivo e dúvidas frequentes, e ver o desempenho da turma."
        acoes={<Botao icone={Plus} onClick={() => setNova(true)}>Nova mentoria</Botao>} />
      <Cartao>
        <ul className="divide-y divide-slate-100">
          {dados.map((m) => {
            const proprias = Object.keys(m.regras || {}).length;
            return (
              <li key={m.id} className="group relative flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3 transition-colors hover:bg-slate-50" onMouseEnter={() => prefetch(`/admin/mentorias/${m.id}`)}>
                <div className="min-w-0 flex-1 basis-60">
                  <Link to={`/admin/mentorias/${m.id}`} className="block truncate text-[0.8125rem] font-medium text-marinho-900 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-hover:text-marinho-700">
                    {m.nome}
                  </Link>
                  <p className="truncate text-[0.7188rem] text-slate-500">{[m.banca, m.cargo].filter(Boolean).join(" · ") || "—"}</p>
                </div>
                <dl className="flex gap-4 text-[0.75rem] text-slate-500">
                  <div><dt className="sr-only">Alunos</dt><dd><strong className="font-semibold tabular-nums text-marinho-900">{m.alunos}</strong> alunos</dd></div>
                  <div><dt className="sr-only">Metas</dt><dd><strong className="font-semibold tabular-nums text-marinho-900">{m.metas}</strong> metas</dd></div>
                  <div><dt className="sr-only">Etapas</dt><dd><strong className="font-semibold tabular-nums text-marinho-900">{m.ciclos}</strong> etapas</dd></div>
                </dl>
                <div className="relative z-10 flex items-center gap-2">
                  {m.status !== "ativa" && STATUS_MENTORIA[m.status] && <Selo tom={STATUS_MENTORIA[m.status][0]}>{STATUS_MENTORIA[m.status][1]}</Selo>}
                  {proprias ? <Selo tom="ouro">{proprias} regra(s) própria(s)</Selo> : <Selo>Regras padrão</Selo>}
                  <Botao tamanho="sm" variante="secundario" icone={Settings2} onClick={() => setEditando(m)} disabled={!config}>Regras</Botao>
                </div>
                <ChevronRight className="hidden size-4 text-slate-300 transition-colors group-hover:text-slate-500 sm:block" aria-hidden />
              </li>
            );
          })}
        </ul>
      </Cartao>
      {nova && <ModalMentoria aoFechar={() => setNova(false)} aoSalvar={(m) => { setNova(false); recarregar(); navegar(`/admin/mentorias/${m.id}?aba=metas`); }} />}
      {editando && config && <EditorRegras mentoria={editando} global={config.progressao} aoFechar={() => setEditando(null)} aoSalvar={() => { setEditando(null); recarregar(); }} />}
    </div>
  );
};

export default Mentorias;
