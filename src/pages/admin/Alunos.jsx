import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Megaphone, Plus, Search, Users } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api, qs } from "../../api/cliente";
import { AreaTexto, Botao, Campo, Cartao, CabecalhoPagina, ErroCarga, Esqueleto, Modal, Selecao, Selo, Vazio, useAviso } from "../../components/ui";
import { relativo, telefone } from "../../utils/formato";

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
  const termo = useDebounce(busca);
  useEffect(() => setPagina(1), [termo, mentoriaId, status]);
  const { dados, erro, carregando, recarregar } = useApi(`/admin/alunos${qs({ busca: termo, mentoriaId, status, pagina, porPagina: 25, ordem: "acesso" })}`, { manterAnterior: true });
  const { dados: mentorias } = useApi("/admin/mentorias");

  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Alunos" descricao="Cadastro, matrículas, progresso e histórico de cada aluno."
        acoes={<><Botao variante="secundario" icone={Megaphone} onClick={() => setComunicado(true)}>Comunicado</Botao><Botao icone={Plus} onClick={() => setNovo(true)}>Novo aluno</Botao></>} />
      <Cartao className="p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_220px_160px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-slate-400" aria-hidden />
            <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, e-mail, telefone ou CPF" aria-label="Buscar alunos" className="block w-full rounded-lg border-0 py-2 pl-9 pr-3 text-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-marinho-600" />
          </div>
          <select value={mentoriaId} onChange={(e) => setMentoriaId(e.target.value)} aria-label="Filtrar por mentoria" className="rounded-lg border-0 py-2 text-sm ring-1 ring-inset ring-slate-300">
            <option value="">Todas as mentorias</option>
            {mentorias?.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filtrar por situação" className="rounded-lg border-0 py-2 text-sm ring-1 ring-inset ring-slate-300">
            <option value="">Qualquer situação</option>
            <option value="ativo">Ativos</option>
            <option value="bloqueado">Bloqueados</option>
          </select>
        </div>
      </Cartao>

      {erro ? <ErroCarga erro={erro} tentarDeNovo={recarregar} /> : (
        <Cartao>
          {carregando && !dados ? (
            <div className="space-y-2 p-4">{Array.from({ length: 6 }).map((_, i) => <Esqueleto key={i} className="h-12" />)}</div>
          ) : dados.itens.length === 0 ? (
            <Vazio icone={Users} titulo="Nenhum aluno encontrado" descricao="Ajuste a busca ou os filtros." />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
                    <tr><th className="px-4 py-2 font-semibold">Aluno</th><th className="px-3 py-2.5 font-semibold">Mentorias</th><th className="px-3 py-2.5 font-semibold">WhatsApp</th><th className="px-3 py-2.5 font-semibold">Último acesso</th><th className="px-3 py-2.5 font-semibold">Situação</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dados.itens.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5"><Link to={`/admin/alunos/${a.id}`} className="font-medium text-marinho-900 hover:underline">{a.nome}</Link><p className="text-xs text-slate-500">{a.email}</p></td>
                        <td className="px-3 py-3 text-slate-600">{a.Matriculas?.filter((m) => m.status === "ativa").map((m) => m.Mentoria?.nome).filter(Boolean).join(", ") || <span className="text-slate-400">—</span>}</td>
                        <td className="px-3 py-3 text-slate-600">{telefone(a.telefone)}</td>
                        <td className="px-3 py-3 text-slate-500">{relativo(a.ultimoAcessoEm)}</td>
                        <td className="px-3 py-3"><Selo tom={a.status === "ativo" ? "sucesso" : "perigo"}>{a.status === "ativo" ? "Ativo" : "Bloqueado"}</Selo></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5 text-sm text-slate-500">
                <span>{dados.total} aluno(s)</span>
                <div className="flex items-center gap-2">
                  <Botao tamanho="sm" variante="secundario" icone={ChevronLeft} onClick={() => setPagina((p) => p - 1)} disabled={pagina <= 1} aria-label="Página anterior" />
                  <span>{pagina} de {dados.paginas}</span>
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
