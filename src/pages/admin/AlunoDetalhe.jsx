import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Ban, CheckCircle2, KeyRound, Lock, MoreHorizontal, RotateCcw, Unlock, XCircle, Copy } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { AreaTexto, BarraProgresso, Botao, Campo, Cartao, CabecalhoCartao, CarregandoPagina, ErroCarga, Modal, Selecao, Selo, useAviso, cx } from "../../components/ui";
import { data, dataHora, dinheiro, pct, relativo, telefone, TIPO_CICLO, PAPEL } from "../../utils/formato";
import { useAuth } from "../../contexts/AuthContext";

const ABAS = [["geral", "Dados"], ["progresso", "Progresso"], ["avaliacoes", "Avaliações"], ["financeiro", "Financeiro"], ["observacoes", "Observações"], ["historico", "Histórico"]];
const ACOES_CICLO = [
  { acao: "liberar", rotulo: "Liberar etapa", icone: Unlock },
  { acao: "passar_direto", rotulo: "Aprovar (passar direto)", icone: CheckCircle2 },
  { acao: "tentativa_extra", rotulo: "Dar tentativa extra", icone: RotateCcw },
  { acao: "bloquear", rotulo: "Remover liberação manual", icone: Lock },
];

const Dados = ({ a, recarregar }) => {
  const avisar = useAviso();
  const { usuario: eu } = useAuth();
  const u = a.usuario;
  const [f, setF] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [link, setLink] = useState(null);
  useEffect(() => setF({ nome: u.nome, email: u.email, telefone: u.telefone || "", cpf: u.cpf || "", endereco: u.endereco || "", papel: u.papel }), [u]);
  const salvar = async () => {
    setSalvando(true);
    try { await api.put(`/admin/alunos/${u.id}`, f); avisar("Dados salvos."); recarregar(); } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  const gerarLink = async () => {
    try { setLink(await api.post(`/admin/alunos/${u.id}/link-senha`)); } catch (e) { avisar(e.message, "erro"); }
  };
  const crm = Object.entries(u.crm || {});
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Cartao className="lg:col-span-2">
        <CabecalhoCartao titulo="Cadastro" />
        <div className="grid gap-4 p-4 sm:grid-cols-2">
          <Campo rotulo="Nome" value={f.nome || ""} onChange={(e) => setF({ ...f, nome: e.target.value })} />
          <Campo rotulo="E-mail" type="email" value={f.email || ""} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <Campo rotulo="WhatsApp" value={f.telefone || ""} onChange={(e) => setF({ ...f, telefone: e.target.value })} />
          <Campo rotulo="CPF" value={f.cpf || ""} onChange={(e) => setF({ ...f, cpf: e.target.value })} />
          <AreaTexto className="sm:col-span-2" rotulo="Endereço" rows={2} value={f.endereco || ""} onChange={(e) => setF({ ...f, endereco: e.target.value })} />
          {eu?.papel === "ADMIN" && (
            <Selecao rotulo="Perfil de acesso" value={f.papel || "ALUNO"} onChange={(e) => setF({ ...f, papel: e.target.value })}>
              {Object.entries(PAPEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Selecao>
          )}
          <div className="flex items-end sm:col-span-2"><Botao onClick={salvar} carregando={salvando}>Salvar alterações</Botao></div>
        </div>
      </Cartao>
      <div className="space-y-4">
        <Cartao className="space-y-3 p-4 text-sm">
          <p><span className="text-slate-500">Último acesso:</span> {relativo(u.ultimoAcessoEm)}</p>
          <p><span className="text-slate-500">Cadastro:</span> {data(u.createdAt)} · {u.origem === "legado" ? "importado do sistema antigo" : "plataforma nova"}</p>
          <p><span className="text-slate-500">XP:</span> {a.gamificacao.xp} · nível {a.gamificacao.nivel} · sequência {a.gamificacao.sequencia} dia(s)</p>
          <Botao variante="secundario" icone={KeyRound} onClick={gerarLink} className="w-full">Gerar link de nova senha</Botao>
          {link && (
            <div className="rounded-lg bg-marinho-50 p-3 text-xs">
              <p className="mb-2 text-marinho-800">Válido por {link.validoPorHoras} h e uma única vez. Envie ao aluno:</p>
              <div className="flex gap-2">
                <input readOnly value={link.link} className="min-w-0 flex-1 rounded bg-white px-2 py-1 ring-1 ring-slate-200" aria-label="Link de redefinição" />
                <button type="button" onClick={() => { navigator.clipboard.writeText(link.link); avisar("Link copiado."); }} className="rounded p-1.5 text-marinho-700 hover:bg-white" aria-label="Copiar link"><Copy className="size-4" /></button>
              </div>
            </div>
          )}
        </Cartao>
        {crm.length > 0 && (
          <Cartao>
            <CabecalhoCartao titulo="Dados comerciais (CRM antigo)" />
            <dl className="divide-y divide-slate-100 text-sm">
              {crm.map(([k, v]) => <div key={k} className="flex justify-between gap-3 px-5 py-2"><dt className="text-slate-500">{k.replaceAll("_", " ")}</dt><dd className="text-right text-slate-800">{String(v)}</dd></div>)}
            </dl>
          </Cartao>
        )}
      </div>
    </div>
  );
};

const Matriculas = ({ a, recarregar }) => {
  const avisar = useAviso();
  const { dados: mentorias } = useApi("/admin/mentorias");
  const [nova, setNova] = useState("");
  const salvar = async (mentoriaId, status) => {
    try { await api.post(`/admin/alunos/${a.usuario.id}/matriculas`, { mentoriaId, status }); avisar("Matrícula atualizada."); recarregar(); } catch (e) { avisar(e.message, "erro"); }
  };
  return (
    <Cartao>
      <CabecalhoCartao titulo="Matrículas" />
      <ul className="divide-y divide-slate-100">
        {a.usuario.Matriculas.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
            <div className="min-w-0 flex-1"><p className="font-medium text-slate-800">{m.Mentoria?.nome}</p><p className="text-xs text-slate-500">desde {data(m.dataInicio)}{m.dataFim ? ` · até ${data(m.dataFim)}` : ""} · origem {m.origem}</p></div>
            <select value={m.status} onChange={(e) => salvar(m.mentoriaId, e.target.value)} aria-label={`Situação da matrícula em ${m.Mentoria?.nome}`} className="rounded-lg border-0 py-1.5 text-sm ring-1 ring-inset ring-slate-300">
              {["ativa", "pausada", "cancelada", "concluida"].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2 border-t border-slate-100 p-4">
        <select value={nova} onChange={(e) => setNova(e.target.value)} aria-label="Nova matrícula" className="min-w-0 flex-1 rounded-lg border-0 py-2 text-sm ring-1 ring-inset ring-slate-300">
          <option value="">Matricular em outra mentoria…</option>
          {mentorias?.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
        </select>
        <Botao onClick={() => { salvar(Number(nova), "ativa"); setNova(""); }} disabled={!nova}>Matricular</Botao>
      </div>
    </Cartao>
  );
};

const Progresso = ({ a, recarregar }) => {
  const avisar = useAviso();
  const [menu, setMenu] = useState(null);
  const [obs, setObs] = useState("");
  const executar = async (acao) => {
    try {
      await api.post(`/admin/alunos/${a.usuario.id}/ciclos/${menu.id}`, { acao, observacao: obs || undefined });
      avisar("Etapa atualizada.");
      setMenu(null);
      setObs("");
      recarregar();
    } catch (e) { avisar(e.message, "erro"); }
  };
  if (!a.progresso.length) return <Cartao className="p-6 text-sm text-slate-500">Sem matrícula ativa.</Cartao>;
  return (
    <div className="space-y-4">
      {a.progresso.map((p) => (
        <Cartao key={p.mentoriaId}>
          <CabecalhoCartao titulo={p.mentoria} descricao={`${p.progresso.aprovados}/${p.progresso.total} etapas aprovadas · próximo passo: ${p.proximoPasso?.ciclo.titulo || "—"}`} acao={<span className="text-lg font-bold text-marinho-900">{p.progresso.percentual}%</span>} />
          <div className="divide-y divide-slate-100">
            {p.metas.map((m) => (
              <details key={m.id} className="group">
                <summary className="flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm hover:bg-slate-50">
                  <span className="flex-1 font-medium text-slate-800">{m.titulo}</span>
                  <BarraProgresso valor={m.percentual} fina tom={m.status === "concluida" ? "sucesso" : "ouro"} className="w-28" rotulo={m.titulo} />
                  <span className="w-12 text-right text-xs text-slate-500">{m.aprovados}/{m.total}</span>
                </summary>
                <ul className="bg-slate-50/60 px-5 py-2">
                  {m.disciplinas.flatMap((d) => d.ciclos.map((c) => ({ ...c, disciplina: d.nome }))).map((c) => (
                    <li key={c.id} className="flex items-center gap-3 py-1.5 text-sm">
                      {c.status === "aprovado" ? <CheckCircle2 className="size-4 text-emerald-500" aria-label="Aprovada" /> : c.status === "bloqueado" ? <Lock className="size-4 text-slate-300" aria-label="Bloqueada" /> : <RotateCcw className="size-4 text-ouro-500" aria-label="Disponível" />}
                      <span className="min-w-0 flex-1 truncate">{c.disciplina} · {c.conteudo?.nome || TIPO_CICLO[c.tipo]}</span>
                      <span className="text-xs text-slate-500">{c.tentativasUsadas ? `${pct(c.melhorPercentual)} · ${c.tentativasUsadas}x` : "—"}{c.passadoDireto ? " · manual" : ""}</span>
                      <button type="button" onClick={() => setMenu({ ...c })} className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700" aria-label={`Ações da etapa ${c.titulo}`}><MoreHorizontal className="size-4" /></button>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </Cartao>
      ))}
      <Modal aberto={Boolean(menu)} aoFechar={() => setMenu(null)} titulo="Ação na etapa">
        <p className="mb-3 text-sm text-slate-600">{menu?.titulo}</p>
        <AreaTexto rotulo="Observação (opcional, fica no histórico)" rows={2} value={obs} onChange={(e) => setObs(e.target.value)} />
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {ACOES_CICLO.map((x) => <Botao key={x.acao} variante="secundario" icone={x.icone} onClick={() => executar(x.acao)}>{x.rotulo}</Botao>)}
        </div>
      </Modal>
    </div>
  );
};

const Avaliacoes = ({ a }) => (
  <Cartao>
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
          <tr><th className="px-4 py-2">Etapa</th><th className="px-3 py-2.5">Data</th><th className="px-3 py-2.5 text-right">Nota</th><th className="px-3 py-2.5">Origem</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {a.avaliacoes.map((v) => (
            <tr key={v.id}>
              <td className="px-4 py-2"><span className="inline-flex items-center gap-2">{v.aprovado ? <CheckCircle2 className="size-4 text-emerald-500" aria-label="Aprovada" /> : <XCircle className="size-4 text-red-400" aria-label="Não aprovada" />}{v.Ciclo?.Disciplina?.nome} · {v.meta} · {TIPO_CICLO[v.Ciclo?.tipo]}</span></td>
              <td className="px-3 py-2.5 text-slate-500">{dataHora(v.finalizadoEm)}</td>
              <td className="px-3 py-2.5 text-right font-semibold">
                {pct(v.percentual)}
                {v.percentualOriginal !== null && Math.abs(Number(v.percentualOriginal) - Number(v.percentual)) >= 0.5 && (
                  <span className="block text-[11px] font-normal text-amber-600" title="Nota gravada no sistema antigo, antes do recálculo pelo gabarito">antigo: {pct(v.percentualOriginal)}</span>
                )}
              </td>
              <td className="px-3 py-2.5">{v.origem === "legado" ? <Selo>Sistema antigo</Selo> : <Selo tom="info">Plataforma</Selo>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Cartao>
);

const Financeiro = ({ a }) => (
  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
    <Cartao>
      <CabecalhoCartao titulo="Assinaturas" />
      {a.assinaturas.length === 0 ? <p className="px-4 py-3 text-sm text-slate-500">Nenhuma assinatura (matrícula manual).</p> : (
        <ul className="divide-y divide-slate-100">{a.assinaturas.map((s) => <li key={s.id} className="flex justify-between px-4 py-2.5 text-sm"><span>{s.Plano?.nome} · {dinheiro(s.valorCentavos)}</span><Selo>{s.status}</Selo></li>)}</ul>
      )}
    </Cartao>
    <Cartao>
      <CabecalhoCartao titulo="Pagamentos" />
      {a.pagamentos.length === 0 ? <p className="px-4 py-3 text-sm text-slate-500">Nenhum pagamento registrado.</p> : (
        <ul className="divide-y divide-slate-100">{a.pagamentos.map((p) => <li key={p.id} className="flex justify-between px-4 py-2.5 text-sm"><span>{dinheiro(p.valorCentavos)} · {data(p.pagoEm || p.createdAt)}</span><Selo>{p.status}</Selo></li>)}</ul>
      )}
    </Cartao>
  </div>
);

const Observacoes = ({ a, recarregar }) => {
  const avisar = useAviso();
  const [texto, setTexto] = useState("");
  const salvar = async () => {
    try { await api.post(`/admin/alunos/${a.usuario.id}/observacoes`, { texto }); setTexto(""); recarregar(); } catch (e) { avisar(e.message, "erro"); }
  };
  return (
    <Cartao>
      <div className="space-y-3 p-4">
        <AreaTexto rotulo="Nova observação interna" value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} ajuda="Visível só para a equipe." />
        <Botao onClick={salvar} disabled={!texto.trim()}>Adicionar</Botao>
      </div>
      <ul className="divide-y divide-slate-100 border-t border-slate-100">
        {a.observacoes.map((o) => <li key={o.id} className="px-4 py-2.5"><p className="whitespace-pre-wrap text-sm text-slate-800">{o.texto}</p><p className="mt-1 text-xs text-slate-400">{o.autor?.nome || "—"} · {dataHora(o.createdAt)}</p></li>)}
      </ul>
    </Cartao>
  );
};

const Historico = ({ a }) => (
  <Cartao>
    {a.historico.length === 0 ? <p className="px-4 py-3 text-sm text-slate-500">Nenhuma alteração registrada.</p> : (
      <ul className="divide-y divide-slate-100">
        {a.historico.map((h) => <li key={h.id} className="px-4 py-2.5 text-sm"><p className="font-medium text-slate-800">{h.acao.replaceAll("_", " ").toLowerCase()}</p><p className="text-xs text-slate-500">{h.Usuario?.nome || "sistema"} · {dataHora(h.createdAt)}</p></li>)}
      </ul>
    )}
  </Cartao>
);

const AlunoDetalhe = () => {
  const { id } = useParams();
  const avisar = useAviso();
  const [aba, setAba] = useState("geral");
  const { dados: a, erro, carregando, recarregar } = useApi(`/admin/alunos/${id}`);
  if (carregando && !a) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const bloqueado = a.usuario.status === "bloqueado";
  const alternarStatus = async () => {
    try { await api.post(`/admin/alunos/${id}/status`, { status: bloqueado ? "ativo" : "bloqueado" }); avisar(bloqueado ? "Acesso liberado." : "Acesso bloqueado e sessões encerradas."); recarregar(); } catch (e) { avisar(e.message, "erro"); }
  };
  const conteudo = {
    geral: <><Dados a={a} recarregar={recarregar} /><div className="mt-6"><Matriculas a={a} recarregar={recarregar} /></div></>,
    progresso: <Progresso a={a} recarregar={recarregar} />,
    avaliacoes: <Avaliacoes a={a} />,
    financeiro: <Financeiro a={a} />,
    observacoes: <Observacoes a={a} recarregar={recarregar} />,
    historico: <Historico a={a} />,
  }[aba];
  return (
    <div className="space-y-4">
      <Link to="/admin/alunos" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-marinho-800"><ArrowLeft className="size-4" aria-hidden /> Alunos</Link>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-marinho-900">{a.usuario.nome}</h1>
          <p className="text-sm text-slate-500">{a.usuario.email} · {telefone(a.usuario.telefone)} · {PAPEL[a.usuario.papel]}</p>
        </div>
        <div className="flex items-center gap-2">
          <Selo tom={bloqueado ? "perigo" : "sucesso"}>{bloqueado ? "Bloqueado" : "Ativo"}</Selo>
          <Botao variante={bloqueado ? "secundario" : "perigo"} icone={bloqueado ? Unlock : Ban} onClick={alternarStatus}>{bloqueado ? "Desbloquear" : "Bloquear acesso"}</Botao>
        </div>
      </header>
      <nav className="-mx-1 flex gap-1 overflow-x-auto border-b border-slate-200" role="tablist">
        {ABAS.map(([k, r]) => (
          <button key={k} type="button" role="tab" aria-selected={aba === k} onClick={() => setAba(k)} className={cx("whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium", aba === k ? "border-ouro-400 text-marinho-900" : "border-transparent text-slate-500 hover:text-slate-700")}>{r}</button>
        ))}
      </nav>
      {conteudo}
    </div>
  );
};

export default AlunoDetalhe;
