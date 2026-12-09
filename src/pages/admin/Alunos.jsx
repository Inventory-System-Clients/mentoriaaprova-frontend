import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Megaphone, MessageCircle, Plus, Search, Users } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api, qs } from "../../api/cliente";
import { AreaTexto, Botao, Campo, Cartao, CabecalhoPagina, ErroCarga, Esqueleto, Iniciais, Modal, Segmentos, Selecao, Selo, Vazio, cx, linkWhatsApp, useAviso } from "../../components/ui";
import { numero, relativo, telefone } from "../../utils/formato";

const useDebounce = (valor, ms = 350) => {
  const [v, setV] = useState(valor);
  useEffect(() => { const t = setTimeout(() => setV(valor), ms); return () => clearTimeout(t); }, [valor, ms]);
  return v;
};

const NovoAluno = ({ aberto, aoFechar, mentorias }) => {
  const avisar = useAviso();
  const navegar = useNavigate();
  const [f, setF] = useState({ nome: "", email: "", telefone: "", senha: "", mentoriaIds: [] });
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    setSalvando(true);
    try {
      const r = await api.post("/admin/alunos", f);
      avisar("Aluno cadastrado.");
      aoFechar();
      navegar(`/admin/alunos/${r.id}`);
    } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  return (
    <Modal aberto={aberto} aoFechar={aoFechar} titulo="Novo aluno" rodape={<><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao onClick={salvar} carregando={salvando} disabled={!f.nome || !f.email || !f.senha}>Cadastrar</Botao></>}>
      <div className="space-y-4">
        <Campo rotulo="Nome completo" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
        <Campo rotulo="E-mail" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Campo rotulo="WhatsApp" type="tel" value={f.telefone} onChange={(e) => setF({ ...f, telefone: e.target.value })} />
        <Campo rotulo="Senha inicial" type="text" value={f.senha} onChange={(e) => setF({ ...f, senha: e.target.value })} ajuda="Mínimo de 8 caracteres, com letras e números. Envie ao aluno por um canal seguro." />
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-slate-700">Matricular em</legend>
          <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg p-2 ring-1 ring-slate-200">
            {mentorias?.map((m) => (
              <label key={m.id} className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-slate-50">
                <input type="checkbox" checked={f.mentoriaIds.includes(m.id)} onChange={(e) => setF({ ...f, mentoriaIds: e.target.checked ? [...f.mentoriaIds, m.id] : f.mentoriaIds.filter((x) => x !== m.id) })} />
                {m.nome}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </Modal>
  );
};

const Comunicado = ({ aberto, aoFechar, mentorias }) => {
  const avisar = useAviso();
  const [f, setF] = useState({ titulo: "", mensagem: "", mentoriaId: "" });
  const [enviando, setEnviando] = useState(false);
  const enviar = async () => {
    setEnviando(true);
    try {
      const r = await api.post("/admin/comunicados", { ...f, mentoriaId: f.mentoriaId || undefined });
      avisar(`Comunicado enviado para ${r.enviados} aluno(s).`);
      setF({ titulo: "", mensagem: "", mentoriaId: "" });
      aoFechar();
    } catch (e) { avisar(e.message, "erro"); } finally { setEnviando(false); }
  };
  return (
    <Modal aberto={aberto} aoFechar={aoFechar} titulo="Comunicado para alunos" rodape={<><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao onClick={enviar} carregando={enviando} disabled={!f.titulo.trim()}>Enviar</Botao></>}>
      <div className="space-y-4">
        <Selecao rotulo="Para quem" value={f.mentoriaId} onChange={(e) => setF({ ...f, mentoriaId: e.target.value })}>
          <option value="">Todos os alunos ativos</option>
          {mentorias?.map((m) => <option key={m.id} value={m.id}>Alunos de {m.nome}</option>)}
        </Selecao>
        <Campo rotulo="Título" value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} maxLength={200} />
        <AreaTexto rotulo="Mensagem" value={f.mensagem} onChange={(e) => setF({ ...f, mensagem: e.target.value })} maxLength={5000} />
        <p className="text-xs text-slate-500">Aparece no sino de avisos da área do aluno.</p>
      </div>
    </Modal>
  );
};

const Alunos = () => {
  const [busca, setBusca] = useState("");
  const [mentoriaId, setMentoriaId] = useState("");
  const [status, setStatus] = useState("");
  const [pagina, setPagina] = useState(1);
  const [novo, setNovo] = useState(false);
  const [comunicado, setComunicado] = useState(false);
  const campoBusca = useRef(null);
  const termo = useDebounce(busca);
  useEffect(() => setPagina(1), [termo, mentoriaId, status]);
  // "/" foca a busca, como em ferramentas de desenvolvedor.
  useEffect(() => {
    const tecla = (e) => {
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); campoBusca.current?.focus(); }
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, []);
  const { dados, erro, carregando, recarregar } = useApi(`/admin/alunos${qs({ busca: termo, mentoriaId, status, pagina, porPagina: 25, ordem: "acesso" })}`, { manterAnterior: true });
  const { dados: mentorias } = useApi("/admin/mentorias");
  const atualizando = Boolean(dados) && termo !== busca;

  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Alunos" descricao={dados ? `${numero(dados.total)} cadastrados com estes filtros · ordenados pelo acesso mais recente` : "Cadastro, matrículas, progresso e histórico."}
        acoes={<><Botao variante="secundario" icone={Megaphone} onClick={() => setComunicado(true)}>Comunicado</Botao><Botao icone={Plus} onClick={() => setNovo(true)}>Novo aluno</Botao></>} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-slate-400" aria-hidden />
          <input ref={campoBusca} type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nome, e-mail, telefone ou CPF" aria-label="Buscar alunos"
            className="block h-8 w-full rounded-md border-0 bg-white pl-8 pr-8 text-[0.8125rem] ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-marinho-600" />
          <kbd className="pointer-events-none absolute right-2 top-1.5 hidden rounded border border-slate-200 px-1 text-[0.625rem] text-slate-400 sm:block">/</kbd>
        </div>
        <div className="flex gap-2">
          <select value={mentoriaId} onChange={(e) => setMentoriaId(e.target.value)} aria-label="Filtrar por mentoria" className="h-8 min-w-0 flex-1 rounded-md border-0 bg-white py-0 text-[0.8125rem] ring-1 ring-inset ring-slate-300 sm:w-56 sm:flex-none">
            <option value="">Todas as mentorias</option>
            {mentorias?.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
          <Segmentos rotulo="Situação" valor={status} onChange={setStatus} opcoes={[{ valor: "", rotulo: "Todos" }, { valor: "ativo", rotulo: "Ativos" }, { valor: "bloqueado", rotulo: "Bloqueados" }]} />
        </div>
      </div>

      {erro ? <ErroCarga erro={erro} tentarDeNovo={recarregar} /> : (
        <Cartao className={cx("transition-opacity", atualizando && "opacity-60")}>
          {carregando && !dados ? (
            <div className="space-y-2 p-3">{Array.from({ length: 8 }).map((_, i) => <Esqueleto key={i} className="h-10" />)}</div>
          ) : dados.itens.length === 0 ? (
            <Vazio icone={Users} titulo="Nenhum aluno encontrado" descricao="Ajuste a busca ou os filtros." />
          ) : (
            <>
              <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,2fr)_140px_110px_24px] gap-3 border-b border-slate-100 px-4 py-2 text-[0.6875rem] font-medium uppercase tracking-wider text-slate-400 md:grid">
                <span>Aluno</span><span>Mentorias ativas</span><span>WhatsApp</span><span>Último acesso</span><span />
              </div>
              <ul className="divide-y divide-slate-100">
                {dados.itens.map((a) => {
                  const ativas = a.Matriculas?.filter((m) => m.status === "ativa").map((m) => m.Mentoria?.nome).filter(Boolean) || [];
                  const zap = linkWhatsApp(a.telefone);
                  const dias = a.ultimoAcessoEm ? (Date.now() - new Date(a.ultimoAcessoEm)) / 86400_000 : Infinity;
                  return (
                    <li key={a.id} className="group relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-4 py-2 hover:bg-slate-50 md:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_140px_110px_24px]">
                      <div className="contents md:flex md:min-w-0 md:items-center md:gap-3">
                        <Iniciais nome={a.nome} className="row-span-2 size-8 text-[0.6875rem]" />
                        <div className="min-w-0">
                          <Link to={`/admin/alunos/${a.id}`} className="block truncate text-[0.8125rem] font-medium text-marinho-900 after:absolute after:inset-0">{a.nome}</Link>
                          <p className="truncate text-[0.7188rem] text-slate-500">{a.email}</p>
                        </div>
                      </div>
                      <p className="col-start-2 truncate text-[0.75rem] text-slate-600 md:col-start-auto">{ativas.join(", ") || <span className="text-slate-400">sem matrícula ativa</span>}</p>
                      <div className="hidden md:block">
                        {zap ? <a href={zap} target="_blank" rel="noopener noreferrer" className="relative z-10 inline-flex items-center gap-1 text-[0.7812rem] text-slate-600 hover:text-emerald-700"><MessageCircle className="size-3.5" aria-hidden />{telefone(a.telefone)}</a> : <span className="text-slate-400">—</span>}
                      </div>
                      <span className={cx("col-start-3 row-start-1 text-right text-[0.75rem] md:col-start-auto md:row-start-auto md:text-left", dias > 14 ? "text-red-600" : dias > 7 ? "text-amber-700" : "text-slate-500")}>
                        {a.status === "bloqueado" ? <Selo tom="perigo">Bloqueado</Selo> : relativo(a.ultimoAcessoEm)}
                      </span>
                      <ChevronRight className="hidden size-4 text-slate-300 group-hover:text-slate-500 md:block" aria-hidden />
                    </li>
                  );
                })}
              </ul>
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2 text-[0.7812rem] text-slate-500">
                <span>{numero(dados.total)} aluno(s)</span>
                <div className="flex items-center gap-2">
                  <Botao tamanho="sm" variante="secundario" icone={ChevronLeft} onClick={() => setPagina((p) => p - 1)} disabled={pagina <= 1} aria-label="Página anterior" />
                  <span className="tabular-nums">{pagina} / {dados.paginas}</span>
                  <Botao tamanho="sm" variante="secundario" icone={ChevronRight} onClick={() => setPagina((p) => p + 1)} disabled={pagina >= dados.paginas} aria-label="Próxima página" />
                </div>
              </div>
            </>
          )}
        </Cartao>
      )}
      <NovoAluno aberto={novo} aoFechar={() => setNovo(false)} mentorias={mentorias} />
      <Comunicado aberto={comunicado} aoFechar={() => setComunicado(false)} mentorias={mentorias} />
    </div>
  );
};

export default Alunos;
