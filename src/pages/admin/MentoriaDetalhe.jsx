import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, ArrowDown, ArrowUp, CalendarClock, ChevronDown, ExternalLink, Pencil, Play, Plus, Radio, Search, Settings2, Trash2, Video,
} from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import {
  Abas, AreaTexto, BarraProgresso, Botao, Campo, Cartao, CabecalhoCartao, CarregandoPagina, ErroCarga, Esqueleto, FaixaNumeros, Iniciais,
  ListaDados, Modal, Numero, Segmentos, Selecao, Selo, Vazio, VideoYoutube, cx, useAviso,
} from "../../components/ui";
import EditorRegras from "../../components/admin/EditorRegras";
import ModalMentoria, { STATUS_MENTORIA } from "../../components/admin/ModalMentoria";
import { useAuth } from "../../contexts/AuthContext";
import { Ranking as ListaRanking } from "../../components/ranking/Ranking";
import { dataHora, numero, pct, relativo, TIPO_CICLO } from "../../utils/formato";

const miniatura = (id) => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/mqdefault.jpg`;
// Mesmo critério do servidor, só para mostrar a prévia enquanto se digita.
const idYoutube = (v) => {
  const s = String(v || "").trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  return s.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|live|shorts|v)\/)([\w-]{11})/)?.[1] || null;
};

const CarregandoAba = () => <div className="space-y-3"><Esqueleto className="h-24" /><Esqueleto className="h-64" /></div>;

// Campo de link do YouTube com prévia do vídeo reconhecido.
const CampoVideo = ({ rotulo, valor, onChange, ajuda }) => {
  const id = idYoutube(valor);
  return (
    <div className="space-y-2">
      <Campo rotulo={rotulo} value={valor} onChange={(e) => onChange(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" ajuda={ajuda} erro={valor && !id ? "Não reconheci esse link do YouTube." : undefined} />
      {id && <VideoYoutube id={id} titulo="Prévia" />}
    </div>
  );
};

// ------------------------------------------------------------ visão geral
const ModalVideoApresentacao = ({ mentoria, aoFechar, aoSalvar }) => {
  const avisar = useAviso();
  const [valor, setValor] = useState(mentoria.videoApresentacao ? `https://youtu.be/${mentoria.videoApresentacao}` : "");
  const [salvando, setSalvando] = useState(false);
  const salvar = async (video) => {
    setSalvando(true);
    try {
      await api.put(`/admin/mentorias/${mentoria.id}/apresentacao`, { video });
      avisar(video ? "Vídeo de apresentação salvo." : "Vídeo removido.");
      aoSalvar();
    } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  return (
    <Modal aberto aoFechar={aoFechar} titulo="Vídeo de apresentação" largura="max-w-2xl"
      rodape={<>
        {mentoria.videoApresentacao && <Botao variante="secundario" icone={Trash2} onClick={() => salvar("")} disabled={salvando} className="mr-auto">Remover vídeo</Botao>}
        <Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao>
        <Botao onClick={() => salvar(valor)} carregando={salvando} disabled={!idYoutube(valor)}>Salvar</Botao>
      </>}>
      <CampoVideo rotulo="Link do vídeo no YouTube" valor={valor} onChange={setValor} ajuda="Pode ser vídeo não listado. O aluno vê este vídeo na aba Apresentação da trilha." />
    </Modal>
  );
};

const VisaoGeral = ({ m, config, recarregar, irPara }) => {
  const [video, setVideo] = useState(false);
  const [regras, setRegras] = useState(false);
  const proprias = Object.keys(m.regras || {});
  const g = config?.progressao;
  const valorRegra = (k, sufixo = "") => {
    const v = m.regras?.[k] ?? g?.[k];
    if (v === undefined) return "—";
    if (typeof v === "boolean") return v ? "Sim" : "Não";
    const zero = { maxTentativas: "Ilimitadas", esperaEntreTentativasHoras: "Sem espera" }[k];
    return <span className={cx(m.regras?.[k] !== undefined && "font-semibold text-ouro-700")}>{Number(v) === 0 && zero ? zero : `${v}${sufixo}`}</span>;
  };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-4">
        <Cartao className="overflow-hidden">
          <CabecalhoCartao titulo="Vídeo de apresentação" icone={Video} descricao="O aluno vê na aba Apresentação da trilha."
            acao={<Botao tamanho="sm" variante="secundario" icone={m.videoApresentacao ? Pencil : Plus} onClick={() => setVideo(true)}>{m.videoApresentacao ? "Trocar vídeo" : "Adicionar vídeo"}</Botao>} />
          <div className="p-4">
            {m.videoApresentacao ? <VideoYoutube id={m.videoApresentacao} titulo={`Apresentação · ${m.nome}`} /> : (
              <button type="button" onClick={() => setVideo(true)} className="grid aspect-video w-full place-items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-500 transition-colors hover:border-marinho-300 hover:text-marinho-700">
                <span className="flex flex-col items-center gap-2 text-[0.8125rem]"><Video className="size-7" aria-hidden />Adicionar vídeo de apresentação</span>
              </button>
            )}
          </div>
        </Cartao>
        {m.descricao && (
          <Cartao className="p-4">
            <h2 className="mb-1.5 text-[0.8125rem] font-semibold text-marinho-900">Sobre a mentoria</h2>
            <p className="whitespace-pre-line text-[0.8125rem] leading-relaxed text-slate-600">{m.descricao}</p>
          </Cartao>
        )}
      </div>
      <div className="space-y-4">
        <Cartao>
          <CabecalhoCartao titulo="Conteúdo" />
          <ul className="divide-y divide-slate-100 text-[0.8125rem]">
            {[
              ["Metas", m.contagem.metas, "metas"],
              ["Etapas de conteúdo", m.contagem.etapas, "metas"],
              ["Revisões e estudo reverso", m.contagem.revisoes, "revisoes"],
              ["Videoaulas", m.contagem.videoaulas, "videoaulas"],
              ["Aulas ao vivo", m.contagem.aoVivo, "aovivo"],
              ["Dúvidas frequentes", m.faq.length, "faq"],
            ].map(([r, v, aba]) => (
              <li key={r}>
                <button type="button" onClick={() => irPara(aba)} className="flex w-full items-center justify-between px-4 py-2 text-left hover:bg-slate-50">
                  <span className="text-slate-600">{r}</span><span className="font-semibold tabular-nums text-marinho-900">{numero(v)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Cartao>
        <Cartao>
          <CabecalhoCartao titulo="Regras de aprovação" descricao={proprias.length ? `${proprias.length} regra(s) própria(s) em destaque` : "Usando o padrão da plataforma"}
            acao={<Botao tamanho="sm" variante="secundario" icone={Settings2} onClick={() => setRegras(true)} disabled={!config}>Editar</Botao>} />
          <ListaDados className="px-4 py-1" itens={[
            ["Nota mínima", valorRegra("percentualMinimoAvaliacao", "%")],
            ["Para liberar a meta", valorRegra("percentualConclusaoMeta", "%")],
            ["Tentativas", valorRegra("maxTentativas")],
            ["Espera entre tentativas", valorRegra("esperaEntreTentativasHoras", " h")],
            ["Progressão livre", valorRegra("progressaoLivre")],
          ]} />
        </Cartao>
      </div>
      {video && <ModalVideoApresentacao mentoria={m} aoFechar={() => setVideo(false)} aoSalvar={() => { setVideo(false); recarregar(); }} />}
      {regras && g && <EditorRegras mentoria={m} global={g} aoFechar={() => setRegras(false)} aoSalvar={() => { setRegras(false); recarregar(); }} />}
    </div>
  );
};

// ------------------------------------------------- metas, etapas e revisões
const tomTaxa = (v) => (v === null || v === undefined ? "text-slate-400" : v >= 80 ? "text-emerald-600" : v >= 50 ? "text-amber-600" : "text-red-600");

// Troca o item de lugar com o vizinho (dentro da lista completa) e devolve os ids na nova ordem.
const trocar = (lista, idA, idB) => {
  const ids = lista.map((x) => x.id);
  const i = ids.indexOf(idA);
  const j = ids.indexOf(idB);
  if (i < 0 || j < 0) return ids;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  return ids;
};

const BotoesOrdem = ({ acima, abaixo, aoMover, rotulo }) => (
  <>
    <Botao tamanho="sm" variante="fantasma" icone={ArrowUp} disabled={!acima} onClick={() => aoMover(acima)} aria-label={`Subir ${rotulo}`} />
    <Botao tamanho="sm" variante="fantasma" icone={ArrowDown} disabled={!abaixo} onClick={() => aoMover(abaixo)} aria-label={`Descer ${rotulo}`} />
  </>
);

const ModalConfirmar = ({ titulo, texto, rotulo = "Remover", aoConfirmar, aoFechar }) => {
  const [ocupado, setOcupado] = useState(false);
  const confirmar = async () => {
    setOcupado(true);
    try { await aoConfirmar(); } finally { setOcupado(false); }
  };
  return (
    <Modal aberto aoFechar={aoFechar} titulo={titulo}
      rodape={<><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao variante="perigo" carregando={ocupado} onClick={confirmar}>{rotulo}</Botao></>}>
      <p className="text-sm text-slate-600">{texto}</p>
    </Modal>
  );
};

const ModalMeta = ({ mentoriaId, meta, aoFechar, aoSalvar }) => {
  const avisar = useAviso();
  const [f, setF] = useState({ titulo: meta?.tituloProprio || meta?.titulo || "", descricao: meta?.descricao || "" });
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    setSalvando(true);
    try {
      if (meta) await api.put(`/admin/mentorias/${mentoriaId}/metas/${meta.id}`, f);
      else await api.post(`/admin/mentorias/${mentoriaId}/metas`, f);
      avisar(meta ? "Meta atualizada." : "Meta criada. Agora adicione as etapas.");
      aoSalvar();
    } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  return (
    <Modal aberto aoFechar={aoFechar} titulo={meta ? "Editar meta" : "Nova meta"}
      rodape={<><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao onClick={salvar} carregando={salvando} disabled={!f.titulo.trim()}>Salvar</Botao></>}>
      <div className="space-y-4">
        <Campo rotulo="Título" value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="Ex.: Meta 01 — Fundamentos" />
        <AreaTexto rotulo="Descrição (opcional)" rows={3} value={f.descricao} onChange={(e) => setF({ ...f, descricao: e.target.value })} ajuda="O aluno vê ao abrir a meta." />
      </div>
    </Modal>
  );
};

// Etapa = uma prova da trilha: disciplina, conteúdos de onde saem as questões e quantas questões.
const ModalEtapa = ({ mentoriaId, metas, etapa, metaId, tipoPadrao, aoFechar, aoSalvar }) => {
  const avisar = useAviso();
  const { dados: disciplinas } = useApi("/admin/catalogo/disciplinas", { frescorMs: 300_000 });
  const [f, setF] = useState(() => ({
    metaId: etapa?.metaId || metaId || metas[0]?.id || "",
    disciplinaId: etapa?.disciplinaId || "",
    tipo: etapa?.tipo || tipoPadrao || "conteudo",
    titulo: etapa?.titulo || "",
    questoesPrevistas: etapa?.questoes || 10,
    conteudoIds: (etapa?.conteudos || []).map((c) => c.id),
  }));
  const [busca, setBusca] = useState("");
  const [salvando, setSalvando] = useState(false);
  const { dados: conteudos, carregando: carregandoConteudos } = useApi(`/admin/catalogo/disciplinas/${f.disciplinaId || 0}/conteudos`, { ativo: Boolean(f.disciplinaId), frescorMs: 300_000 });
  const disciplina = (disciplinas || []).find((d) => d.id === Number(f.disciplinaId));
  const escolhidos = new Set(f.conteudoIds);
  const disponiveis = f.conteudoIds.length ? (conteudos || []).filter((c) => escolhidos.has(c.id)).reduce((s, c) => s + c.questoes, 0) : disciplina?.questoes || 0;
  const termo = busca.trim().toLowerCase();
  const filtrados = (conteudos || []).filter((c) => !termo || c.nome.toLowerCase().includes(termo));
  const alternar = (cid) => setF({ ...f, conteudoIds: escolhidos.has(cid) ? f.conteudoIds.filter((x) => x !== cid) : [...f.conteudoIds, cid] });
  const salvar = async () => {
    setSalvando(true);
    try {
      const corpo = { disciplinaId: Number(f.disciplinaId), tipo: f.tipo, titulo: f.titulo, questoesPrevistas: Number(f.questoesPrevistas), conteudoIds: f.conteudoIds };
      if (etapa) await api.put(`/admin/mentorias/${mentoriaId}/etapas/${etapa.id}`, corpo);
      else await api.post(`/admin/mentorias/${mentoriaId}/etapas`, { ...corpo, metaId: Number(f.metaId) });
      avisar(etapa ? "Etapa atualizada." : "Etapa criada.");
      aoSalvar();
    } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  return (
    <Modal aberto aoFechar={aoFechar} titulo={etapa ? "Editar etapa" : "Nova etapa"} largura="max-w-2xl"
      rodape={<><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao onClick={salvar} carregando={salvando} disabled={!f.metaId || !f.disciplinaId || !disponiveis || !(Number(f.questoesPrevistas) > 0)}>Salvar</Botao></>}>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Selecao rotulo="Meta" value={f.metaId} onChange={(e) => setF({ ...f, metaId: e.target.value })} disabled={Boolean(etapa)}>
            {metas.map((m) => <option key={m.id} value={m.id}>{m.titulo}</option>)}
          </Selecao>
          <Selecao rotulo="Tipo" value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}>
            {Object.entries(TIPO_CICLO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
          </Selecao>
        </div>
        <Selecao rotulo="Disciplina" value={f.disciplinaId} onChange={(e) => setF({ ...f, disciplinaId: e.target.value, conteudoIds: [] })}
          ajuda="As questões da prova saem do banco de questões desta disciplina.">
          <option value="">{disciplinas ? "Escolha…" : "Carregando…"}</option>
          {(disciplinas || []).map((d) => <option key={d.id} value={d.id} disabled={!d.questoes}>{d.nome} ({numero(d.questoes)} questões)</option>)}
        </Selecao>
        {f.disciplinaId && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[0.8125rem] font-medium text-slate-800">Conteúdos <span className="font-normal text-slate-500">(opcional: sem nenhum, a prova usa a disciplina toda)</span></p>
              {f.conteudoIds.length > 0 && <button type="button" className="text-[0.75rem] text-marinho-700 hover:underline" onClick={() => setF({ ...f, conteudoIds: [] })}>Limpar ({f.conteudoIds.length})</button>}
            </div>
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar conteúdo" aria-label="Buscar conteúdo" className="h-9 w-full rounded-md bg-white px-3 text-[0.8125rem] ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-marinho-400" />
            <div className="max-h-56 overflow-y-auto rounded-md ring-1 ring-slate-200">
              {carregandoConteudos && !conteudos ? <p className="p-3 text-[0.8125rem] text-slate-500">Carregando…</p> : filtrados.length === 0 ? <p className="p-3 text-[0.8125rem] text-slate-500">Nenhum conteúdo encontrado.</p> : (
                <ul className="divide-y divide-slate-100">
                  {filtrados.slice(0, 200).map((c) => (
                    <li key={c.id}>
                      <label className={cx("flex items-center gap-2.5 px-3 py-1.5 text-[0.8125rem] hover:bg-slate-50", c.questoes ? "cursor-pointer" : "cursor-not-allowed opacity-50")}>
                        <input type="checkbox" checked={escolhidos.has(c.id)} disabled={!c.questoes && !escolhidos.has(c.id)} onChange={() => alternar(c.id)} />
                        <span className="min-w-0 flex-1 truncate text-slate-800">{c.nome}</span>
                        <span className="shrink-0 tabular-nums text-slate-400">{numero(c.questoes)}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Questões na prova" type="number" min="1" max="200" value={f.questoesPrevistas} onChange={(e) => setF({ ...f, questoesPrevistas: e.target.value })}
            ajuda={f.disciplinaId ? `${numero(disponiveis)} questões disponíveis no banco${disponiveis && disponiveis < Number(f.questoesPrevistas) ? " (a prova completa com outras da disciplina)" : ""}` : undefined} />
          <Campo rotulo="Título (opcional)" value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="Sem título, mostra o conteúdo" />
        </div>
        {etapa && <p className="text-[0.7188rem] text-slate-500">As provas já feitas nesta etapa continuam valendo. Depois de editada aqui, a etapa não é mais sobrescrita pela sincronização com o sistema antigo.</p>}
      </div>
    </Modal>
  );
};

const TabelaCiclos = ({ ciclos, mostrarTipo, acoes }) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[44rem] text-[0.8125rem]">
      <thead>
        <tr className="border-b border-slate-100 text-left text-[0.6875rem] font-medium uppercase tracking-wide text-slate-400">
          <th className="w-full px-4 py-2 font-medium">Etapa</th>
          <th className="px-2 py-2 text-right font-medium">Questões</th>
          <th className="px-2 py-2 text-right font-medium" title="Alunos aprovados / alunos que já fizeram a prova">Aprovados</th>
          <th className="px-2 py-2 text-right font-medium">Média</th>
          <th className="px-2 py-2 text-right font-medium" title="Provas aprovadas sobre todas as tentativas">Aprovação</th>
          {acoes && <th className="px-2 py-2"><span className="sr-only">Ações</span></th>}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {ciclos.map((c, i) => (
          <tr key={c.id} className="hover:bg-slate-50/70">
            <td className="max-w-0 px-4 py-2">
              <div className="flex items-center gap-2">
                <span className="size-2 shrink-0 rounded-full" style={{ background: c.cor || "#94a3b8" }} aria-hidden />
                <div className="min-w-0">
                  <p className="truncate font-medium text-marinho-900">{c.titulo || c.conteudo || c.conteudos?.[0]?.nome || `${c.disciplina || "Etapa"} (disciplina toda)`}</p>
                  <p className="truncate text-[0.7188rem] text-slate-500">
                    {c.disciplina}{mostrarTipo && ` · ${TIPO_CICLO[c.tipo] || c.tipo}`}
                    {c.conteudos?.length > 1 && ` · ${c.conteudos.length} conteúdos`}
                  </p>
                </div>
              </div>
            </td>
            <td className="px-2 py-2 text-right tabular-nums text-slate-600">{c.questoes || "—"}</td>
            <td className="px-2 py-2 text-right tabular-nums text-slate-600"><strong className="font-semibold text-marinho-900">{c.aprovados}</strong>{c.iniciaram ? <span className="text-slate-400"> / {c.iniciaram}</span> : null}</td>
            <td className={cx("px-2 py-2 text-right tabular-nums", tomTaxa(c.media))}>{pct(c.media)}</td>
            <td className={cx("px-2 py-2 text-right tabular-nums", tomTaxa(c.taxa))}>{c.provas ? pct(c.taxa) : "—"}</td>
            {acoes && <td className="whitespace-nowrap px-2 py-1 text-right">{acoes(c, i)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Estrutura = ({ id, revisoes, podeEditar }) => {
  const avisar = useAviso();
  const { dados, erro, carregando, recarregar } = useApi(`/admin/mentorias/${id}/estrutura`);
  const [aberta, setAberta] = useState(null);
  const [busca, setBusca] = useState("");
  const [modal, setModal] = useState(null);
  const todasMetas = useMemo(() => (dados || []).filter((m) => m.id), [dados]);
  const termo = busca.trim().toLowerCase();
  const metas = useMemo(() => (dados || [])
    .map((m) => ({
      ...m,
      visiveis: m.ciclos.filter((c) => (revisoes ? c.tipo !== "conteudo" : c.tipo === "conteudo")
        && (!termo || `${c.conteudo} ${c.titulo} ${c.disciplina} ${(c.conteudos || []).map((x) => x.nome).join(" ")}`.toLowerCase().includes(termo))),
    }))
    .filter((m) => m.visiveis.length || (!termo && podeEditar && m.id)), [dados, revisoes, termo, podeEditar]);
  const executar = async (fn, ok) => {
    try { await fn(); if (ok) avisar(ok); recarregar(); } catch (e) { avisar(e.message, "erro"); }
  };
  if (carregando && !dados) return <CarregandoAba />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const expandida = aberta ?? (termo ? "todas" : metas[0]?.id);
  const fechar = () => setModal(null);
  const salvo = () => { setModal(null); recarregar(); };
  const moverMeta = (meta, vizinho) => executar(() => api.put(`/admin/mentorias/${id}/metas/ordem`, { ids: trocar(todasMetas, meta.id, vizinho.id) }));
  const moverEtapa = (meta, c, vizinho) => executar(() => api.put(`/admin/mentorias/${id}/metas/${meta.id}/etapas/ordem`, { ids: trocar(meta.ciclos, c.id, vizinho.id) }));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="max-w-xl text-[0.75rem] text-slate-500">
          {revisoes ? "Revisões e estudo reverso de cada meta. " : "Cada meta tem etapas; cada etapa é uma prova com questões do banco. "}
          {podeEditar ? "O que for criado ou alterado aqui não é sobrescrito pela sincronização com o sistema antigo." : "A estrutura vem do sistema antigo pela sincronização."}
        </p>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <label className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <span className="sr-only">Buscar etapa</span>
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar disciplina ou conteúdo" className="h-9 w-full rounded-md bg-white pl-8 pr-3 text-[0.8125rem] ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-marinho-400" />
          </label>
          {podeEditar && !revisoes && <Botao icone={Plus} onClick={() => setModal({ tipo: "meta" })}>Nova meta</Botao>}
        </div>
      </div>
      {metas.length === 0 ? (
        <Cartao>
          <Vazio titulo={termo ? "Nada encontrado" : todasMetas.length ? (revisoes ? "Sem revisões" : "Sem etapas") : "Nenhuma meta ainda"}
            descricao={termo ? "Tente outro termo." : todasMetas.length ? "Nenhuma etapa ativa." : "Comece criando a primeira meta da trilha."}
            acao={podeEditar && !termo && !todasMetas.length ? <Botao variante="secundario" icone={Plus} onClick={() => setModal({ tipo: "meta" })}>Criar a primeira meta</Botao> : null} />
        </Cartao>
      ) : metas.map((m) => {
        const aberto = expandida === "todas" || expandida === m.id;
        const provas = m.visiveis.reduce((s, c) => s + c.provas, 0);
        const posicao = todasMetas.findIndex((x) => x.id === m.id);
        return (
          <Cartao key={m.id ?? "sem"} className="overflow-hidden">
            <div className="flex items-center gap-1 pr-2 hover:bg-slate-50">
              <button type="button" onClick={() => setAberta(aberto ? -1 : m.id)} aria-expanded={aberto} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-2.5 text-left">
                <ChevronDown className={cx("size-4 shrink-0 text-slate-400 transition-transform", !aberto && "-rotate-90")} aria-hidden />
                <span className="min-w-0 flex-1 truncate text-[0.8125rem] font-semibold text-marinho-900">{m.titulo}</span>
                <span className="shrink-0 text-[0.7188rem] text-slate-500">{m.visiveis.length} {m.visiveis.length === 1 ? "etapa" : "etapas"} · {numero(provas)} provas</span>
              </button>
              {podeEditar && m.id && !revisoes && (
                <div className="flex shrink-0 items-center">
                  <BotoesOrdem rotulo="meta" acima={termo ? null : todasMetas[posicao - 1]} abaixo={termo ? null : todasMetas[posicao + 1]} aoMover={(v) => moverMeta(m, v)} />
                  <Botao tamanho="sm" variante="fantasma" icone={Pencil} onClick={() => setModal({ tipo: "meta", meta: m })} aria-label={`Editar ${m.titulo}`} />
                  <Botao tamanho="sm" variante="fantasma" icone={Trash2} onClick={() => setModal({ tipo: "removerMeta", meta: m })} aria-label={`Remover ${m.titulo}`} />
                </div>
              )}
            </div>
            {aberto && (
              <div className="border-t border-slate-100">
                {m.visiveis.length > 0 && (
                  <TabelaCiclos ciclos={m.visiveis} mostrarTipo={revisoes}
                    acoes={podeEditar && m.id ? (c, j) => (
                      <div className="inline-flex items-center">
                        <BotoesOrdem rotulo="etapa" acima={termo ? null : m.visiveis[j - 1]} abaixo={termo ? null : m.visiveis[j + 1]} aoMover={(v) => moverEtapa(m, c, v)} />
                        <Botao tamanho="sm" variante="fantasma" icone={Pencil} onClick={() => setModal({ tipo: "etapa", etapa: { ...c, metaId: m.id } })} aria-label="Editar etapa" />
                        <Botao tamanho="sm" variante="fantasma" icone={Trash2} onClick={() => setModal({ tipo: "removerEtapa", etapa: c })} aria-label="Remover etapa" />
                      </div>
                    ) : null} />
                )}
                {podeEditar && m.id && (
                  <div className={cx("px-4 py-2", m.visiveis.length > 0 && "border-t border-slate-100")}>
                    <Botao tamanho="sm" variante="fantasma" icone={Plus} onClick={() => setModal({ tipo: "etapa", metaId: m.id })}>{revisoes ? "Nova revisão" : "Nova etapa"}</Botao>
                  </div>
                )}
              </div>
            )}
          </Cartao>
        );
      })}
      {modal?.tipo === "meta" && <ModalMeta mentoriaId={id} meta={modal.meta} aoFechar={fechar} aoSalvar={salvo} />}
      {modal?.tipo === "etapa" && <ModalEtapa mentoriaId={id} metas={todasMetas} etapa={modal.etapa} metaId={modal.metaId} tipoPadrao={revisoes ? "revisao" : "conteudo"} aoFechar={fechar} aoSalvar={salvo} />}
      {modal?.tipo === "removerMeta" && (
        <ModalConfirmar titulo="Remover meta" aoFechar={fechar}
          texto={`“${modal.meta.titulo}” e as etapas dela saem da trilha dos alunos. As provas já feitas continuam no histórico.`}
          aoConfirmar={() => executar(() => api.del(`/admin/mentorias/${id}/metas/${modal.meta.id}`), "Meta removida.").then(fechar)} />
      )}
      {modal?.tipo === "removerEtapa" && (
        <ModalConfirmar titulo="Remover etapa" aoFechar={fechar}
          texto="A etapa sai da trilha dos alunos. As provas já feitas e as aprovações continuam no histórico."
          aoConfirmar={() => executar(() => api.del(`/admin/mentorias/${id}/etapas/${modal.etapa.id}`), "Etapa removida.").then(fechar)} />
      )}
    </div>
  );
};

// ------------------------------------------------------------ videoaulas
const ModalAula = ({ aula, modo, mentoriaId, grupoId, aoFechar, aoSalvar }) => {
  const avisar = useAviso();
  const nova = modo === "nova";
  const [f, setF] = useState({ titulo: aula?.titulo || "", descricao: aula?.descricao || "", video: aula?.videoId ? `https://youtu.be/${aula.videoId}` : "" });
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    setSalvando(true);
    try {
      if (nova) await api.post(`/admin/mentorias/${mentoriaId}/grupos/${grupoId}/aulas`, f);
      else await api.put(`/admin/aulas/${aula.id}`, f);
      avisar(nova ? "Aula adicionada." : "Aula atualizada.");
      aoSalvar();
    } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  if (modo === "ver") {
    return (
      <Modal aberto aoFechar={aoFechar} titulo={aula.titulo} largura="max-w-3xl">
        {aula.videoId ? <VideoYoutube id={aula.videoId} titulo={aula.titulo} /> : <Vazio titulo="Sem vídeo" descricao="Esta aula ainda não tem vídeo." />}
        {aula.descricao && <p className="mt-3 whitespace-pre-line text-[0.8125rem] text-slate-600">{aula.descricao}</p>}
      </Modal>
    );
  }
  return (
    <Modal aberto aoFechar={aoFechar} titulo={nova ? "Nova videoaula" : "Editar videoaula"} largura="max-w-2xl"
      rodape={<><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao onClick={salvar} carregando={salvando} disabled={!f.titulo.trim() || !idYoutube(f.video)}>Salvar</Botao></>}>
      <div className="space-y-4">
        <Campo rotulo="Título" value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} />
        <AreaTexto rotulo="Descrição" rows={3} value={f.descricao} onChange={(e) => setF({ ...f, descricao: e.target.value })} />
        <CampoVideo rotulo="Vídeo no YouTube" valor={f.video} onChange={(video) => setF({ ...f, video })}
          ajuda={!nova && f.video && idYoutube(f.video) !== aula.videoId ? "Trocar o vídeo zera o progresso dos alunos nesta aula." : "Pode ser vídeo não listado."} />
        {!nova && <p className="text-[0.7188rem] text-slate-500">Depois de editada aqui, a aula não é mais sobrescrita pela sincronização com o sistema antigo.</p>}
      </div>
    </Modal>
  );
};

const ModalGrupo = ({ mentoriaId, grupo, aoFechar, aoSalvar }) => {
  const avisar = useAviso();
  const { dados: estrutura } = useApi(`/admin/mentorias/${mentoriaId}/estrutura`, { ativo: !grupo });
  const { dados: disciplinas } = useApi("/admin/catalogo/disciplinas", { ativo: !grupo, frescorMs: 300_000 });
  const [f, setF] = useState({ titulo: grupo?.titulo || "", tipo: "meta", metaId: "", disciplinaId: "" });
  const [salvando, setSalvando] = useState(false);
  const metas = (estrutura || []).filter((m) => m.id);
  // Disciplinas que já têm etapa na meta escolhida aparecem primeiro.
  const daMeta = new Set((estrutura || []).find((m) => m.id === Number(f.metaId))?.ciclos.map((c) => c.disciplinaId) || []);
  const listaDisc = [...(disciplinas || [])].sort((a, b) => Number(daMeta.has(b.id)) - Number(daMeta.has(a.id)));
  const salvar = async () => {
    setSalvando(true);
    try {
      if (grupo) await api.put(`/admin/mentorias/${mentoriaId}/grupos/${grupo.id}`, { titulo: f.titulo });
      else await api.post(`/admin/mentorias/${mentoriaId}/grupos`, { titulo: f.titulo, tipo: f.tipo, ...(f.tipo === "meta" ? { metaId: Number(f.metaId), disciplinaId: Number(f.disciplinaId) } : {}) });
      avisar(grupo ? "Grupo renomeado." : "Grupo criado. Agora adicione as aulas.");
      aoSalvar();
    } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  const valido = f.titulo.trim() && (grupo || f.tipo === "aula_gravada" || (f.metaId && f.disciplinaId));
  return (
    <Modal aberto aoFechar={aoFechar} titulo={grupo ? "Renomear grupo de aulas" : "Novo grupo de aulas"}
      rodape={<><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao onClick={salvar} carregando={salvando} disabled={!valido}>Salvar</Botao></>}>
      <div className="space-y-4">
        <Campo rotulo="Nome do grupo" value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="Ex.: Português — Meta 01" />
        {!grupo && (
          <>
            <Selecao rotulo="Onde as aulas aparecem" value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}>
              <option value="meta">Numa etapa da trilha (meta + disciplina)</option>
              <option value="aula_gravada">Na biblioteca de aulas gravadas</option>
            </Selecao>
            {f.tipo === "meta" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Selecao rotulo="Meta" value={f.metaId} onChange={(e) => setF({ ...f, metaId: e.target.value })}>
                  <option value="">{estrutura ? (metas.length ? "Escolha…" : "Crie uma meta antes") : "Carregando…"}</option>
                  {metas.map((m) => <option key={m.id} value={m.id}>{m.titulo}</option>)}
                </Selecao>
                <Selecao rotulo="Disciplina" value={f.disciplinaId} onChange={(e) => setF({ ...f, disciplinaId: e.target.value })} ajuda="O aluno vê estas aulas ao abrir a etapa desta disciplina na meta.">
                  <option value="">{disciplinas ? "Escolha…" : "Carregando…"}</option>
                  {listaDisc.map((d) => <option key={d.id} value={d.id}>{d.nome}{daMeta.has(d.id) ? " · tem etapa nesta meta" : ""}</option>)}
                </Selecao>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
};

const Videoaulas = ({ id, podeEditar }) => {
  const avisar = useAviso();
  const { dados, erro, carregando, recarregar } = useApi(`/admin/mentorias/${id}/videoaulas`);
  const [filtro, setFiltro] = useState("todas");
  const [busca, setBusca] = useState("");
  const [abertos, setAbertos] = useState({});
  const [aula, setAula] = useState(null);
  const [modal, setModal] = useState(null);
  const termo = busca.trim().toLowerCase();
  const grupos = useMemo(() => (dados || [])
    .filter((g) => filtro === "todas" || (filtro === "gravadas" ? g.tipo === "aula_gravada" : g.tipo !== "aula_gravada"))
    .map((g) => ({ ...g, todas: g.aulas, aulas: termo && !g.titulo.toLowerCase().includes(termo) ? g.aulas.filter((a) => a.titulo.toLowerCase().includes(termo)) : g.aulas }))
    .filter((g) => g.aulas.length || !termo), [dados, filtro, termo]);
  const executar = async (fn, ok) => {
    try { await fn(); if (ok) avisar(ok); recarregar(); } catch (e) { avisar(e.message, "erro"); }
  };
  if (carregando && !dados) return <CarregandoAba />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const total = (dados || []).reduce((s, g) => s + g.aulas.length, 0);
  const fechar = () => setModal(null);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmentos rotulo="Tipo" valor={filtro} onChange={setFiltro} opcoes={[
          { valor: "todas", rotulo: "Todas", contagem: total },
          { valor: "metas", rotulo: "Das metas" },
          { valor: "gravadas", rotulo: "Aulas gravadas" },
        ]} />
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <label className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <span className="sr-only">Buscar aula</span>
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar aula" className="h-9 w-full rounded-md bg-white pl-8 pr-3 text-[0.8125rem] ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-marinho-400" />
          </label>
          {podeEditar && <Botao icone={Plus} onClick={() => setModal({ tipo: "grupo" })}>Novo grupo de aulas</Botao>}
        </div>
      </div>
      {grupos.length === 0 ? (
        <Cartao><Vazio icone={Video} titulo="Nenhuma videoaula" descricao={termo ? "Tente outro termo." : "Crie um grupo de aulas e adicione os vídeos do YouTube."}
          acao={podeEditar && !termo ? <Botao variante="secundario" icone={Plus} onClick={() => setModal({ tipo: "grupo" })}>Novo grupo de aulas</Botao> : null} /></Cartao>
      ) : grupos.map((g, i) => {
        const aberto = abertos[g.id] ?? (Boolean(termo) || grupos.length <= 3);
        const secao = g.tipo === "aula_gravada" ? "Aulas gravadas" : g.metas[0] || "Sem meta";
        const anterior = grupos[i - 1];
        const novaSecao = !anterior || secao !== (anterior.tipo === "aula_gravada" ? "Aulas gravadas" : anterior.metas[0] || "Sem meta");
        const moverAula = (a, v) => executar(() => api.put(`/admin/mentorias/${id}/grupos/${g.id}/aulas/ordem`, { ids: trocar(g.todas, a.id, v.id) }));
        return (
          <div key={g.id} className="space-y-2">
            {novaSecao && <h3 className={cx("px-1 text-[0.6875rem] font-semibold uppercase tracking-wide text-slate-400", i > 0 && "pt-3")}>{secao}</h3>}
            <Cartao className="overflow-hidden">
              <div className="flex items-center gap-1 pr-2 hover:bg-slate-50">
                <button type="button" onClick={() => setAbertos({ ...abertos, [g.id]: !aberto })} aria-expanded={aberto} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-2.5 text-left">
                  <ChevronDown className={cx("size-4 shrink-0 text-slate-400 transition-transform", !aberto && "-rotate-90")} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.8125rem] font-semibold text-marinho-900">{g.titulo}</p>
                    {g.metas.length > 1 && <p className="truncate text-[0.7188rem] text-slate-500">Também em {g.metas.slice(1).join(", ")}</p>}
                  </div>
                  {g.status !== "ativo" && <Selo tom="alerta">Inativo</Selo>}
                  <span className="shrink-0 text-[0.7188rem] tabular-nums text-slate-500">{g.aulas.length} {g.aulas.length === 1 ? "aula" : "aulas"}</span>
                </button>
                {podeEditar && (
                  <div className="flex shrink-0 items-center">
                    <Botao tamanho="sm" variante="fantasma" icone={Pencil} onClick={() => setModal({ tipo: "grupo", grupo: g })} aria-label={`Renomear ${g.titulo}`} />
                    <Botao tamanho="sm" variante="fantasma" icone={Trash2} onClick={() => setModal({ tipo: "removerGrupo", grupo: g })} aria-label={`Remover ${g.titulo}`} />
                  </div>
                )}
              </div>
              {aberto && (
                <ul className="divide-y divide-slate-100 border-t border-slate-100">
                  {g.aulas.map((a, j) => (
                    <li key={a.id} className="flex items-center gap-3 px-4 py-2">
                      <button type="button" onClick={() => setAula({ aula: a, modo: "ver" })} className="group relative h-12 w-20 shrink-0 overflow-hidden rounded bg-slate-100" aria-label={`Assistir ${a.titulo}`}>
                        {a.videoId && <img src={miniatura(a.videoId)} alt="" loading="lazy" className="size-full object-cover" />}
                        <span className="absolute inset-0 grid place-items-center bg-marinho-950/20 opacity-80 transition-opacity group-hover:opacity-100"><Play className="size-4 fill-white text-white" aria-hidden /></span>
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[0.8125rem] font-medium text-marinho-900">{a.titulo}</p>
                        <p className="truncate text-[0.7188rem] text-slate-500">
                          {a.videoId ? `${numero(a.assistiram)} assistiram · ${numero(a.concluiram)} concluíram` : "Sem vídeo"}
                          {a.editadaPainel && a.id < 1_000_000_000 && " · editada no painel"}
                        </p>
                      </div>
                      {a.status === "sem_video" && <Selo tom="perigo">Sem vídeo</Selo>}
                      <div className="flex shrink-0 items-center">
                        {podeEditar && !termo && <BotoesOrdem rotulo="aula" acima={g.aulas[j - 1]} abaixo={g.aulas[j + 1]} aoMover={(v) => moverAula(a, v)} />}
                        <Botao tamanho="sm" variante="fantasma" icone={Pencil} onClick={() => setAula({ aula: a, modo: "editar" })}>Editar</Botao>
                        {podeEditar && <Botao tamanho="sm" variante="fantasma" icone={Trash2} onClick={() => setModal({ tipo: "removerAula", aula: a })} aria-label={`Remover ${a.titulo}`} />}
                      </div>
                    </li>
                  ))}
                  {podeEditar && (
                    <li className="px-4 py-2">
                      <Botao tamanho="sm" variante="fantasma" icone={Plus} onClick={() => setAula({ modo: "nova", grupoId: g.id })}>Nova aula</Botao>
                    </li>
                  )}
                </ul>
              )}
            </Cartao>
          </div>
        );
      })}
      {aula && <ModalAula aula={aula.aula} modo={aula.modo} mentoriaId={id} grupoId={aula.grupoId} aoFechar={() => setAula(null)} aoSalvar={() => { setAula(null); recarregar(); }} />}
      {modal?.tipo === "grupo" && <ModalGrupo mentoriaId={id} grupo={modal.grupo} aoFechar={fechar} aoSalvar={() => { fechar(); recarregar(); }} />}
      {modal?.tipo === "removerGrupo" && (
        <ModalConfirmar titulo="Remover grupo de aulas" aoFechar={fechar}
          texto={`“${modal.grupo.titulo}” e as aulas dele deixam de aparecer para os alunos. O progresso de quem já assistiu fica guardado.`}
          aoConfirmar={() => executar(() => api.del(`/admin/mentorias/${id}/grupos/${modal.grupo.id}`), "Grupo removido.").then(fechar)} />
      )}
      {modal?.tipo === "removerAula" && (
        <ModalConfirmar titulo="Remover aula" aoFechar={fechar}
          texto={`“${modal.aula.titulo}” deixa de aparecer para os alunos. O progresso de quem já assistiu fica guardado.`}
          aoConfirmar={() => executar(() => api.del(`/admin/mentorias/${id}/aulas/${modal.aula.id}`), "Aula removida.").then(fechar)} />
      )}
    </div>
  );
};

// -------------------------------------------------------------- ao vivo
const paraCampoData = (v) => {
  const d = v ? new Date(v) : new Date(Date.now() + 86_400_000);
  if (!v) d.setHours(19, 0, 0, 0);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const ModalAoVivo = ({ mentoriaId, aula, aoFechar, aoSalvar }) => {
  const avisar = useAviso();
  const [f, setF] = useState(() => ({
    titulo: aula?.titulo || "",
    descricao: aula?.descricao || "",
    inicioEm: paraCampoData(aula?.inicioEm),
    linkTransmissao: aula?.linkTransmissao || "",
    gravacao: aula?.gravacaoVideoId ? `https://youtu.be/${aula.gravacaoVideoId}` : "",
  }));
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    setSalvando(true);
    try {
      const corpo = { ...f, inicioEm: new Date(f.inicioEm).toISOString() };
      if (aula) await api.put(`/admin/mentorias/${mentoriaId}/ao-vivo/${aula.id}`, corpo);
      else await api.post(`/admin/mentorias/${mentoriaId}/ao-vivo`, corpo);
      avisar(aula ? "Aula ao vivo atualizada." : "Aula ao vivo publicada.");
      aoSalvar();
    } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  const gravacaoOk = !f.gravacao || idYoutube(f.gravacao);
  return (
    <Modal aberto aoFechar={aoFechar} titulo={aula ? "Editar aula ao vivo" : "Nova aula ao vivo"} largura="max-w-2xl"
      rodape={<><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao onClick={salvar} carregando={salvando} disabled={!f.titulo.trim() || !f.inicioEm || !gravacaoOk}>{aula ? "Salvar" : "Publicar"}</Botao></>}>
      <div className="space-y-4">
        <Campo rotulo="Título" value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="Ex.: Aulão de revisão — Português" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Data e hora" type="datetime-local" value={f.inicioEm} onChange={(e) => setF({ ...f, inicioEm: e.target.value })} />
          <Campo rotulo="Link da transmissão" value={f.linkTransmissao} onChange={(e) => setF({ ...f, linkTransmissao: e.target.value })} placeholder="https://…" ajuda="YouTube, Meet, Zoom…" />
        </div>
        <AreaTexto rotulo="Descrição" rows={3} value={f.descricao} onChange={(e) => setF({ ...f, descricao: e.target.value })} />
        <CampoVideo rotulo="Gravação no YouTube (depois da aula)" valor={f.gravacao} onChange={(gravacao) => setF({ ...f, gravacao })} ajuda="Opcional. Quando preenchida, o aluno assiste a gravação na própria plataforma." />
      </div>
    </Modal>
  );
};

const situacaoAoVivo = (a) => {
  const inicio = new Date(a.inicioEm).getTime();
  const agora = Date.now();
  if (a.gravacaoVideoId) return { rotulo: "Gravada", tom: "sucesso" };
  if (inicio > agora) return { rotulo: "Agendada", tom: "info" };
  if (agora - inicio < 3 * 3_600_000) return { rotulo: "Ao vivo agora", tom: "perigo" };
  return { rotulo: "Realizada", tom: "neutro" };
};

const AoVivo = ({ id }) => {
  const avisar = useAviso();
  const { dados, erro, carregando, recarregar } = useApi(`/admin/mentorias/${id}/ao-vivo`);
  const [editando, setEditando] = useState(null);
  const [vendo, setVendo] = useState(null);
  const [removendo, setRemovendo] = useState(null);
  const remover = async () => {
    try {
      await api.del(`/admin/mentorias/${id}/ao-vivo/${removendo.id}`);
      avisar("Aula ao vivo removida.");
      setRemovendo(null);
      recarregar();
    } catch (e) { avisar(e.message, "erro"); }
  };
  if (carregando && !dados) return <CarregandoAba />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const proximas = dados.filter((a) => new Date(a.inicioEm) > new Date()).reverse();
  const passadas = dados.filter((a) => new Date(a.inicioEm) <= new Date());
  const Lista = ({ titulo, itens }) => itens.length > 0 && (
    <Cartao>
      <CabecalhoCartao titulo={titulo} />
      <ul className="divide-y divide-slate-100">
        {itens.map((a) => {
          const s = situacaoAoVivo(a);
          const d = new Date(a.inicioEm);
          return (
            <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="grid w-12 shrink-0 place-items-center rounded-md bg-marinho-50 py-1 text-marinho-900">
                <span className="text-base font-semibold leading-none tabular-nums">{d.toLocaleDateString("pt-BR", { day: "2-digit" })}</span>
                <span className="text-[0.6562rem] uppercase text-marinho-600">{d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}</span>
              </div>
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate text-[0.8125rem] font-medium text-marinho-900">{a.titulo}</p>
                <p className="truncate text-[0.7188rem] text-slate-500">{dataHora(a.inicioEm)}{a.descricao ? ` · ${a.descricao}` : ""}</p>
              </div>
              <Selo tom={s.tom}>{s.rotulo}</Selo>
              <div className="flex items-center gap-1">
                {a.gravacaoVideoId && <Botao tamanho="sm" variante="fantasma" icone={Play} onClick={() => setVendo(a)}>Assistir</Botao>}
                {a.linkTransmissao && !a.gravacaoVideoId && <a href={a.linkTransmissao} target="_blank" rel="noreferrer" className="inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[0.8125rem] font-medium text-marinho-800 hover:bg-marinho-50"><ExternalLink className="size-3.5" aria-hidden />Link</a>}
                <Botao tamanho="sm" variante="fantasma" icone={Pencil} onClick={() => setEditando(a)} aria-label="Editar" />
                <Botao tamanho="sm" variante="fantasma" icone={Trash2} onClick={() => setRemovendo(a)} aria-label="Remover" />
              </div>
            </li>
          );
        })}
      </ul>
    </Cartao>
  );
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[0.75rem] text-slate-500">Os alunos matriculados veem estas aulas na trilha da mentoria.</p>
        <Botao icone={Plus} onClick={() => setEditando("nova")}>Nova aula ao vivo</Botao>
      </div>
      {dados.length === 0 ? (
        <Cartao><Vazio icone={Radio} titulo="Nenhuma aula ao vivo" descricao="Publique o link de uma transmissão e, depois, a gravação." acao={<Botao variante="secundario" icone={Plus} onClick={() => setEditando("nova")}>Nova aula ao vivo</Botao>} /></Cartao>
      ) : (
        <>
          <Lista titulo="Próximas" itens={proximas} />
          <Lista titulo="Já realizadas" itens={passadas} />
        </>
      )}
      {editando && <ModalAoVivo mentoriaId={id} aula={editando === "nova" ? null : editando} aoFechar={() => setEditando(null)} aoSalvar={() => { setEditando(null); recarregar(); }} />}
      {vendo && <Modal aberto aoFechar={() => setVendo(null)} titulo={vendo.titulo} largura="max-w-3xl"><VideoYoutube id={vendo.gravacaoVideoId} titulo={vendo.titulo} /></Modal>}
      {removendo && (
        <Modal aberto aoFechar={() => setRemovendo(null)} titulo="Remover aula ao vivo"
          rodape={<><Botao variante="secundario" onClick={() => setRemovendo(null)}>Cancelar</Botao><Botao variante="perigo" onClick={remover}>Remover</Botao></>}>
          <p className="text-sm text-slate-600">“{removendo.titulo}” deixa de aparecer para os alunos.</p>
        </Modal>
      )}
    </div>
  );
};

// ------------------------------------------------------ dúvidas frequentes
const DuvidasFrequentes = ({ m, recarregar }) => {
  const avisar = useAviso();
  const [lista, setLista] = useState(() => m.faq.map((f, i) => ({ ...f, chave: i })));
  const [salvando, setSalvando] = useState(false);
  const original = JSON.stringify(m.faq);
  const limpa = lista.map(({ pergunta, resposta }) => ({ pergunta: pergunta.trim(), resposta: resposta.trim() }));
  const alterado = JSON.stringify(limpa) !== original;
  const incompleta = limpa.some((f) => !f.pergunta || !f.resposta);
  const mudar = (i, campo, valor) => setLista(lista.map((f, j) => (j === i ? { ...f, [campo]: valor } : f)));
  const mover = (i, d) => {
    const nova = [...lista];
    [nova[i], nova[i + d]] = [nova[i + d], nova[i]];
    setLista(nova);
  };
  const salvar = async () => {
    setSalvando(true);
    try {
      await api.put(`/admin/mentorias/${m.id}/apresentacao`, { faq: limpa });
      avisar("Dúvidas frequentes salvas.");
      recarregar();
    } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[0.75rem] text-slate-500">Perguntas que os alunos desta mentoria costumam fazer. Aparecem na trilha, em uma aba própria.</p>
        <Botao variante="secundario" icone={Plus} onClick={() => setLista([...lista, { pergunta: "", resposta: "", chave: Date.now() }])}>Nova pergunta</Botao>
      </div>
      {lista.length === 0 ? (
        <Cartao><Vazio titulo="Nenhuma dúvida cadastrada" descricao="Ex.: “Como funciona a liberação das metas?”" acao={<Botao variante="secundario" icone={Plus} onClick={() => setLista([{ pergunta: "", resposta: "", chave: Date.now() }])}>Adicionar a primeira</Botao>} /></Cartao>
      ) : lista.map((f, i) => (
        <Cartao key={f.chave} className="p-4">
          <div className="flex gap-3">
            <span className="mt-6 grid size-6 shrink-0 place-items-center rounded-full bg-marinho-50 text-[0.7188rem] font-semibold text-marinho-700">{i + 1}</span>
            <div className="min-w-0 flex-1 space-y-3">
              <Campo rotulo="Pergunta" value={f.pergunta} onChange={(e) => mudar(i, "pergunta", e.target.value)} />
              <AreaTexto rotulo="Resposta" rows={3} value={f.resposta} onChange={(e) => mudar(i, "resposta", e.target.value)} />
            </div>
            <div className="mt-6 flex flex-col gap-1">
              <Botao tamanho="sm" variante="fantasma" icone={ArrowUp} disabled={i === 0} onClick={() => mover(i, -1)} aria-label="Subir" />
              <Botao tamanho="sm" variante="fantasma" icone={ArrowDown} disabled={i === lista.length - 1} onClick={() => mover(i, 1)} aria-label="Descer" />
              <Botao tamanho="sm" variante="fantasma" icone={Trash2} onClick={() => setLista(lista.filter((_, j) => j !== i))} aria-label="Remover pergunta" />
            </div>
          </div>
        </Cartao>
      ))}
      {alterado && (
        <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-marinho-900 px-4 py-2.5 text-white shadow-flutuante">
          <span className="text-[0.8125rem]">{incompleta ? "Preencha pergunta e resposta de todos os itens." : "Alterações não salvas."}</span>
          <div className="flex gap-2">
            <Botao tamanho="sm" variante="fantasma" className="text-white hover:bg-white/10" onClick={() => setLista(m.faq.map((x, k) => ({ ...x, chave: k })))}>Descartar</Botao>
            <Botao tamanho="sm" variante="destaque" onClick={salvar} carregando={salvando} disabled={incompleta}>Salvar</Botao>
          </div>
        </div>
      )}
    </div>
  );
};

// ------------------------------------------------------------- desempenho
const Desempenho = ({ id }) => {
  const { dados, erro, carregando, recarregar } = useApi(`/admin/mentorias/${id}/desempenho`);
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState("progresso");
  const [limite, setLimite] = useState(25);
  const alunos = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const l = (dados?.alunos || []).filter((a) => !termo || `${a.nome} ${a.email}`.toLowerCase().includes(termo));
    const chave = { progresso: (a) => -a.percentual, media: (a) => -(a.media ?? -1), parados: (a) => (a.ultima ? new Date(a.ultima).getTime() : 0) }[ordem];
    return [...l].sort((a, b) => chave(a) - chave(b));
  }, [dados, busca, ordem]);
  if (carregando && !dados) return <CarregandoAba />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const r = dados.resumo;
  return (
    <div className="space-y-4">
      <FaixaNumeros>
        <Numero rotulo="Alunos ativos" valor={numero(r.alunos)} detalhe={`${numero(r.ativos7d)} fizeram prova em 7 dias`} />
        <Numero rotulo="Média das provas" valor={pct(r.media)} tom={r.media >= 80 ? "sucesso" : undefined} />
        <Numero rotulo="Aprovação" valor={pct(r.taxaAprovacao)} detalhe="das tentativas" />
        <Numero rotulo="Provas feitas" valor={numero(r.provas)} detalhe={`${numero(r.provas30d)} nos últimos 30 dias`} />
      </FaixaNumeros>

      <div className="grid gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <Cartao className="self-start">
          <CabecalhoCartao titulo="Por meta" descricao="Média das provas e quantos alunos chegaram" />
          <ul className="divide-y divide-slate-100">
            {dados.metas.map((m) => (
              <li key={m.id} className="px-4 py-2">
                <div className="flex items-baseline justify-between gap-2 text-[0.8125rem]">
                  <span className="truncate text-marinho-900">{m.titulo}</span>
                  <span className={cx("shrink-0 font-semibold tabular-nums", tomTaxa(m.media))}>{pct(m.media)}</span>
                </div>
                <BarraProgresso valor={m.media || 0} fina tom={m.media >= 80 ? "sucesso" : "marinho"} className="mt-1" rotulo={`Média ${m.titulo}`} />
                <p className="mt-0.5 text-[0.6875rem] text-slate-400">{m.alunos} alunos · {numero(m.provas)} provas{m.provas ? ` · ${pct(m.taxa)} aprovadas` : ""}</p>
              </li>
            ))}
          </ul>
        </Cartao>

        <Cartao className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5">
            <h2 className="text-[0.8125rem] font-semibold text-marinho-900">Alunos <span className="font-normal text-slate-400">{alunos.length}</span></h2>
            <div className="flex flex-wrap items-center gap-2">
              <Segmentos rotulo="Ordenar" valor={ordem} onChange={setOrdem} opcoes={[{ valor: "progresso", rotulo: "Progresso" }, { valor: "media", rotulo: "Média" }, { valor: "parados", rotulo: "Mais parados" }]} />
              <label className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
                <span className="sr-only">Buscar aluno</span>
                <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar aluno" className="h-8 w-44 rounded-md bg-white pl-8 pr-3 text-[0.8125rem] ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-marinho-400" />
              </label>
            </div>
          </div>
          {alunos.length === 0 ? <Vazio titulo="Nenhum aluno" /> : (
            <ul className="divide-y divide-slate-100">
              {alunos.slice(0, limite).map((a) => (
                <li key={a.id}>
                  <Link to={`/admin/alunos/${a.id}`} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50">
                    <Iniciais nome={a.nome} />
                    <div className="min-w-0 flex-1 basis-40">
                      <p className="truncate text-[0.8125rem] font-medium text-marinho-900">{a.nome}</p>
                      <p className="truncate text-[0.7188rem] text-slate-500">{a.provas ? `última prova ${relativo(a.ultima)}` : "nenhuma prova ainda"}</p>
                    </div>
                    <div className="hidden w-40 sm:block">
                      <div className="flex justify-between text-[0.6875rem] text-slate-500"><span>{a.aprovados}/{a.total} etapas</span><span className="tabular-nums">{a.percentual}%</span></div>
                      <BarraProgresso valor={a.percentual} fina className="mt-1" rotulo="Progresso" />
                    </div>
                    <div className="w-14 text-right">
                      <p className={cx("text-[0.8125rem] font-semibold tabular-nums", tomTaxa(a.media))}>{pct(a.media)}</p>
                      <p className="text-[0.6562rem] text-slate-400">média</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {alunos.length > limite && (
            <div className="border-t border-slate-100 p-2 text-center">
              <Botao tamanho="sm" variante="fantasma" onClick={() => setLimite(limite + 50)}>Mostrar mais ({alunos.length - limite} restantes)</Botao>
            </div>
          )}
        </Cartao>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- ranking
const RankingMentoria = ({ id }) => {
  const { dados, erro, carregando, recarregar } = useApi(`/admin/mentorias/${id}/ranking`);
  if (carregando && !dados) return <CarregandoAba />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <div className="space-y-3">
      <p className="text-[0.75rem] text-slate-500">
        Pontos dos últimos {dados.periodoDias} dias. Os pesos ficam em Configurações › Ranking das mentorias. Os alunos veem o top 20 e a própria posição na trilha.
      </p>
      <ListaRanking itens={dados.lista} pesos={dados.pesos} link={(l) => `/admin/alunos/${l.id}`} />
    </div>
  );
};

// ------------------------------------------------------------------ página
const MentoriaDetalhe = () => {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const aba = params.get("aba") || "geral";
  const irPara = (v) => setParams(v === "geral" ? {} : { aba: v }, { replace: true });
  const { dados: m, erro, carregando, recarregar } = useApi(`/admin/mentorias/${id}`);
  const { dados: config } = useApi("/admin/configuracoes");
  const { usuario } = useAuth();
  // Mesma regra do servidor (mentorias:editar).
  const podeEditar = ["ADMIN", "GESTOR", "PROFESSOR"].includes(usuario?.papel);
  const [editandoDados, setEditandoDados] = useState(false);
  if (carregando && !m) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const abas = [
    { valor: "geral", rotulo: "Visão geral" },
    { valor: "metas", rotulo: "Metas e etapas", contagem: m.contagem.metas },
    { valor: "revisoes", rotulo: "Revisões", contagem: m.contagem.revisoes },
    { valor: "videoaulas", rotulo: "Videoaulas", contagem: m.contagem.videoaulas },
    { valor: "aovivo", rotulo: "Aulas ao vivo", contagem: m.contagem.aoVivo },
    { valor: "faq", rotulo: "Dúvidas frequentes", contagem: m.faq.length },
    { valor: "desempenho", rotulo: "Desempenho" },
    { valor: "ranking", rotulo: "Ranking" },
  ];
  return (
    <div className="space-y-4">
      <Link to="/admin/mentorias" className="inline-flex items-center gap-1 text-[0.7812rem] font-medium text-slate-500 hover:text-marinho-800"><ArrowLeft className="size-3.5" aria-hidden /> Mentorias</Link>
      <header className="flex flex-wrap items-center gap-4">
        {m.imagemUrl ? <img src={m.imagemUrl} alt="" className="size-14 shrink-0 rounded-lg object-cover ring-1 ring-slate-200" /> : (
          <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-marinho-900 text-ouro-300"><CalendarClock className="size-6" aria-hidden /></span>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold tracking-tight text-marinho-900">{m.nome}</h1>
          <p className="text-[0.8125rem] text-slate-500">{[m.banca && `Banca ${m.banca}`, m.cargo, `${numero(m.contagem.alunos)} alunos ativos`].filter(Boolean).join(" · ")}</p>
        </div>
        {m.status !== "ativa" && <Selo tom={STATUS_MENTORIA[m.status]?.[0] || "alerta"}>{STATUS_MENTORIA[m.status]?.[1] || m.status}</Selo>}
        {podeEditar && <Botao variante="secundario" icone={Pencil} onClick={() => setEditandoDados(true)}>Editar dados</Botao>}
      </header>
      {m.status === "rascunho" && (
        <Cartao className="bg-amber-50 p-3 text-[0.8125rem] text-amber-800">
          Rascunho: só a equipe vê esta mentoria. Monte as metas, etapas e videoaulas e, quando estiver pronta, use “Editar dados” para publicar. Para vender, inclua a mentoria num plano em Financeiro.
        </Cartao>
      )}
      {editandoDados && <ModalMentoria mentoria={m} aoFechar={() => setEditandoDados(false)} aoSalvar={() => { setEditandoDados(false); recarregar(); }} />}
      <Abas abas={abas} valor={aba} onChange={irPara} />
      {aba === "geral" && <VisaoGeral m={m} config={config} recarregar={recarregar} irPara={irPara} />}
      {aba === "metas" && <Estrutura id={id} podeEditar={podeEditar} />}
      {aba === "revisoes" && <Estrutura id={id} revisoes podeEditar={podeEditar} />}
      {aba === "videoaulas" && <Videoaulas id={id} podeEditar={podeEditar} />}
      {aba === "aovivo" && <AoVivo id={id} />}
      {aba === "faq" && <DuvidasFrequentes key={JSON.stringify(m.faq)} m={m} recarregar={recarregar} />}
      {aba === "desempenho" && <Desempenho id={id} />}
      {aba === "ranking" && <RankingMentoria id={id} />}
    </div>
  );
};

export default MentoriaDetalhe;
