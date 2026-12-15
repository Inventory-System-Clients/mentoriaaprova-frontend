import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Ban, CheckCircle2, CreditCard, KeyRound, Lock, MoreHorizontal, RotateCcw, Unlock, XCircle, Copy, MessageCircle, Mail, ChevronRight } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import {
  Abas, AreaTexto, BarraProgresso, Botao, Campo, Cartao, CabecalhoCartao, CarregandoPagina, ErroCarga, FaixaNumeros, Iniciais, ListaDados,
  Modal, Numero, Selecao, Selo, Vazio, linkWhatsApp, useAviso, cx,
} from "../../components/ui";
import { MapaCalor } from "../../components/ui/graficos";
import { data, dataHora, dinheiro, pct, primeiroNome, relativo, telefone, TIPO_CICLO, PAPEL } from "../../utils/formato";
import { useAuth } from "../../contexts/AuthContext";
import { descreverOpcao } from "../../components/planos/Planos";

const ACOES_CICLO = [
  { acao: "liberar", rotulo: "Liberar etapa", desc: "O aluno pode fazer a prova agora", icone: Unlock },
  { acao: "passar_direto", rotulo: "Aprovar direto", desc: "Conta como aprovada e libera a próxima", icone: CheckCircle2 },
  { acao: "tentativa_extra", rotulo: "Tentativa extra", desc: "Mais uma chance além do limite", icone: RotateCcw },
  { acao: "bloquear", rotulo: "Remover liberação", desc: "Volta a seguir a regra normal", icone: Lock },
];
const STATUS_PAG = { aprovado: "sucesso", pago: "sucesso", ativa: "sucesso", pendente: "alerta", recusado: "perigo", cancelada: "perigo", cancelado: "perigo" };

const Cadastro = ({ a, recarregar }) => {
  const avisar = useAviso();
  const { usuario: eu } = useAuth();
  const u = a.usuario;
  const [f, setF] = useState({});
  const [salvando, setSalvando] = useState(false);
  useEffect(() => setF({ nome: u.nome, email: u.email, telefone: u.telefone || "", cpf: u.cpf || "", endereco: u.endereco || "", papel: u.papel }), [u]);
  const alterado = ["nome", "email", "telefone", "cpf", "endereco", "papel"].some((k) => (f[k] ?? "") !== (k === "papel" ? u.papel : u[k] || ""));
  const salvar = async () => {
    setSalvando(true);
    try { await api.put(`/admin/alunos/${u.id}`, f); avisar("Dados salvos."); recarregar(); } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  const campo = (k) => ({ value: f[k] || "", onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const crm = Object.entries(u.crm || {});
  return (
    <div className="space-y-4">
      <Cartao>
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <Campo rotulo="Nome" {...campo("nome")} />
          <Campo rotulo="E-mail" type="email" {...campo("email")} />
          <Campo rotulo="WhatsApp" {...campo("telefone")} />
          <Campo rotulo="CPF" {...campo("cpf")} />
          <AreaTexto className="sm:col-span-2" rotulo="Endereço" rows={2} {...campo("endereco")} />
          {eu?.papel === "ADMIN" && (
            <Selecao rotulo="Perfil de acesso" {...campo("papel")}>
              {Object.entries(PAPEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Selecao>
          )}
        </div>
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-4 py-2.5">
          {alterado && <span className="text-xs text-amber-700">Alterações não salvas</span>}
          <Botao onClick={salvar} carregando={salvando} disabled={!alterado}>Salvar</Botao>
        </div>
      </Cartao>
      {crm.length > 0 && (
        <Cartao>
          <CabecalhoCartao titulo="Dados comerciais" descricao="Trazidos do CRM do sistema antigo" />
          <ListaDados className="px-4" itens={crm.map(([k, v]) => [k.replaceAll("_", " "), String(v)])} />
        </Cartao>
      )}
    </div>
  );
};

const Matriculas = ({ a, recarregar }) => {
  const avisar = useAviso();
  const { dados: mentorias } = useApi("/admin/mentorias");
  const [nova, setNova] = useState("");
  const salvar = async (mentoriaId, status) => {
    if (["cancelada", "concluida"].includes(status) && !window.confirm(`Mudar a matrícula para "${status}"? O aluno perde o acesso a esta mentoria.`)) return;
    try { await api.post(`/admin/alunos/${a.usuario.id}/matriculas`, { mentoriaId, status }); avisar("Matrícula atualizada."); recarregar(); } catch (e) { avisar(e.message, "erro"); }
  };
  const jaTem = new Set(a.usuario.Matriculas.map((m) => m.mentoriaId));
  return (
    <Cartao>
      <CabecalhoCartao titulo="Matrículas" />
      <ul className="divide-y divide-slate-100">
        {a.usuario.Matriculas.length === 0 && <li className="px-4 py-3 text-[0.8125rem] text-slate-500">Nenhuma matrícula.</li>}
        {a.usuario.Matriculas.map((m) => (
          <li key={m.id} className="px-4 py-2.5">
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 text-[0.8125rem] font-medium leading-snug text-slate-800">{m.Mentoria?.nome}</p>
              <select value={m.status} onChange={(e) => salvar(m.mentoriaId, e.target.value)} aria-label={`Situação da matrícula em ${m.Mentoria?.nome}`}
                className={cx("shrink-0 rounded border-0 py-0.5 pl-1.5 pr-6 text-[0.7188rem] font-medium ring-1 ring-inset", m.status === "ativa" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-slate-50 text-slate-600 ring-slate-200")}>
                {["ativa", "pausada", "cancelada", "concluida"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <p className="text-[0.7188rem] text-slate-500">desde {data(m.dataInicio)}{m.dataFim ? ` · até ${data(m.dataFim)}` : ""} · {m.origem}</p>
          </li>
        ))}
      </ul>
      <div className="flex gap-2 border-t border-slate-100 p-2.5">
        <select value={nova} onChange={(e) => setNova(e.target.value)} aria-label="Nova matrícula" className="min-w-0 flex-1 rounded-md border-0 py-1 text-[0.7812rem] ring-1 ring-inset ring-slate-300">
          <option value="">Matricular em…</option>
          {mentorias?.filter((m) => !jaTem.has(m.id)).map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
        </select>
        <Botao tamanho="sm" onClick={() => { salvar(Number(nova), "ativa"); setNova(""); }} disabled={!nova}>Matricular</Botao>
      </div>
    </Cartao>
  );
};

const IconeEtapa = ({ c }) => (c.status === "aprovado"
  ? <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-label="Aprovada" />
  : c.status === "bloqueado"
    ? <Lock className="size-4 shrink-0 text-slate-300" aria-label="Bloqueada" />
    : <span className="grid size-4 shrink-0 place-items-center" aria-label="Disponível"><span className="size-2 rounded-full bg-ouro-400 ring-4 ring-ouro-100" /></span>);

const Progresso = ({ a, recarregar }) => {
  const avisar = useAviso();
  const [etapa, setEtapa] = useState(null);
  const [obs, setObs] = useState("");
  const [executando, setExecutando] = useState(null);
  const executar = async (acao) => {
    setExecutando(acao);
    try {
      await api.post(`/admin/alunos/${a.usuario.id}/ciclos/${etapa.id}`, { acao, observacao: obs || undefined });
      avisar("Etapa atualizada.");
      setEtapa(null);
      setObs("");
      recarregar();
    } catch (e) { avisar(e.message, "erro"); } finally { setExecutando(null); }
  };
  if (!a.progresso.length) return <Cartao><Vazio titulo="Sem matrícula ativa" descricao="Matricule o aluno em uma mentoria para acompanhar o progresso." /></Cartao>;
  return (
    <div className="space-y-4">
      {a.progresso.map((p) => (
        <Cartao key={p.mentoriaId}>
          <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-[0.8125rem] font-semibold text-marinho-900">{p.mentoria}</h3>
              <p className="truncate text-[0.7188rem] text-slate-500">{p.progresso.aprovados}/{p.progresso.total} etapas · próxima: {p.proximoPasso?.ciclo.titulo || "—"}</p>
            </div>
            <div className="w-24 text-right">
              <span className="text-[0.9375rem] font-semibold text-marinho-900">{p.progresso.percentual}%</span>
              <BarraProgresso valor={p.progresso.percentual} fina tom="ouro" className="mt-1" />
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {p.metas.map((m) => {
              const atual = m.status !== "concluida" && m.aprovados > 0;
              return (
                <details key={m.id} className="group" open={atual}>
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-2 text-[0.8125rem] hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
                    <ChevronRight className="size-3.5 shrink-0 text-slate-400 transition-transform group-open:rotate-90" aria-hidden />
                    <span className={cx("min-w-0 flex-1 truncate", m.status === "concluida" ? "text-slate-500" : "font-medium text-slate-800")}>{m.titulo}</span>
                    {m.status === "concluida" ? <Selo tom="sucesso">Concluída</Selo> : <BarraProgresso valor={m.percentual} fina tom="ouro" className="hidden w-24 sm:block" rotulo={m.titulo} />}
                    <span className="w-10 text-right text-[0.7188rem] tabular-nums text-slate-500">{m.aprovados}/{m.total}</span>
                  </summary>
                  <ul className="border-t border-slate-100 bg-slate-50/50 py-1 pl-10 pr-2">
                    {m.disciplinas.flatMap((d) => d.ciclos.map((c) => ({ ...c, disciplina: d.nome }))).map((c) => (
                      <li key={c.id} className="flex items-center gap-2.5 py-1 text-[0.7812rem]">
                        <IconeEtapa c={c} />
                        <span className="min-w-0 flex-1 truncate text-slate-700">{c.disciplina} <span className="text-slate-400">· {c.conteudo?.nome || TIPO_CICLO[c.tipo]}</span></span>
                        <span className="shrink-0 text-[0.7188rem] tabular-nums text-slate-500">
                          {c.tentativasUsadas ? <><strong className={cx("font-semibold", c.status === "aprovado" ? "text-emerald-600" : "text-slate-700")}>{pct(c.melhorPercentual)}</strong> · {c.tentativasUsadas}x</> : "—"}
                          {c.passadoDireto && <Selo className="ml-1.5" tom="ouro">manual</Selo>}
                        </span>
                        <button type="button" onClick={() => setEtapa({ ...c })} className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700 hover:ring-1 hover:ring-slate-200" aria-label={`Ações da etapa ${c.titulo}`}><MoreHorizontal className="size-4" /></button>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </div>
        </Cartao>
      ))}
      <Modal aberto={Boolean(etapa)} aoFechar={() => setEtapa(null)} titulo="Ajustar etapa">
        <p className="mb-3 text-[0.8125rem] text-slate-600">{etapa?.disciplina} · {etapa?.titulo}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {ACOES_CICLO.map((x) => (
            <button key={x.acao} type="button" disabled={Boolean(executando)} onClick={() => executar(x.acao)}
              className="flex items-start gap-2.5 rounded-md p-2.5 text-left ring-1 ring-slate-200 hover:bg-slate-50 hover:ring-slate-300 disabled:opacity-50">
              <x.icone className="mt-0.5 size-4 shrink-0 text-marinho-700" aria-hidden />
              <span><span className="block text-[0.8125rem] font-medium text-marinho-900">{x.rotulo}</span><span className="block text-[0.7188rem] text-slate-500">{x.desc}</span></span>
            </button>
          ))}
        </div>
        <AreaTexto className="mt-3" rotulo="Observação (opcional, fica no histórico)" rows={2} value={obs} onChange={(e) => setObs(e.target.value)} />
      </Modal>
    </div>
  );
};

const Avaliacoes = ({ a }) => (
  <Cartao>
    {a.avaliacoes.length === 0 ? <Vazio titulo="Nenhuma avaliação feita" /> : (
      <ul className="divide-y divide-slate-100">
        {a.avaliacoes.map((v) => {
          const divergente = v.percentualOriginal !== null && Math.abs(Number(v.percentualOriginal) - Number(v.percentual)) >= 0.5;
          return (
            <li key={v.id} className="flex items-center gap-3 px-4 py-2">
              {v.aprovado ? <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-label="Aprovada" /> : <XCircle className="size-4 shrink-0 text-red-400" aria-label="Não aprovada" />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.8125rem] text-slate-800">{v.Ciclo?.Disciplina?.nome} <span className="text-slate-400">· {v.meta} · {TIPO_CICLO[v.Ciclo?.tipo]}</span></p>
                <p className="text-[0.7188rem] text-slate-500">{dataHora(v.finalizadoEm)}{v.origem === "legado" && " · sistema antigo"}</p>
              </div>
              <div className="text-right">
                <p className={cx("text-[0.8125rem] font-semibold tabular-nums", v.aprovado ? "text-emerald-600" : "text-red-600")}>{pct(v.percentual)}</p>
                {divergente && <p className="text-[0.6562rem] text-amber-600" title="Nota gravada no sistema antigo, antes do recálculo pelo gabarito">antigo {pct(v.percentualOriginal)}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    )}
  </Cartao>
);

const Financeiro = ({ a }) => (
  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
    <Cartao>
      <CabecalhoCartao titulo="Assinaturas" />
      {a.assinaturas.length === 0 ? <p className="px-4 py-3 text-[0.8125rem] text-slate-500">Nenhuma assinatura — matrícula manual ou do sistema antigo.</p> : (
        <ul className="divide-y divide-slate-100">{a.assinaturas.map((s) => <li key={s.id} className="flex items-center justify-between gap-2 px-4 py-2 text-[0.8125rem]"><span className="min-w-0 truncate">{s.Plano?.nome} · {dinheiro(s.valorCentavos)}</span><Selo tom={STATUS_PAG[s.status]}>{s.status}</Selo></li>)}</ul>
      )}
    </Cartao>
    <Cartao>
      <CabecalhoCartao titulo="Pagamentos" />
      {a.pagamentos.length === 0 ? <p className="px-4 py-3 text-[0.8125rem] text-slate-500">Nenhum pagamento registrado.</p> : (
        <ul className="divide-y divide-slate-100">{a.pagamentos.map((p) => <li key={p.id} className="flex items-center justify-between gap-2 px-4 py-2 text-[0.8125rem]"><span>{dinheiro(p.valorCentavos)} <span className="text-slate-400">· {data(p.pagoEm || p.createdAt)}</span></span><Selo tom={STATUS_PAG[p.status]}>{p.status}</Selo></li>)}</ul>
      )}
    </Cartao>
  </div>
);

const Observacoes = ({ a, recarregar }) => {
  const avisar = useAviso();
  const [texto, setTexto] = useState("");
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    setSalvando(true);
    try { await api.post(`/admin/alunos/${a.usuario.id}/observacoes`, { texto }); setTexto(""); recarregar(); } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  return (
    <Cartao>
      <div className="p-3">
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={2} placeholder="Anotação interna (só a equipe vê). Ctrl+Enter salva."
          onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && texto.trim() && !salvando) salvar(); }}
          className="block w-full resize-y rounded-md border-0 px-2.5 py-1.5 text-[0.8125rem] ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-marinho-600" aria-label="Nova observação" />
        <div className="mt-2 flex justify-end"><Botao tamanho="sm" onClick={salvar} carregando={salvando} disabled={!texto.trim()}>Adicionar</Botao></div>
      </div>
      {a.observacoes.length > 0 && (
        <ol className="space-y-3 border-t border-slate-100 px-4 py-3">
          {a.observacoes.map((o) => (
            <li key={o.id} className="flex gap-2.5">
              <Iniciais nome={o.autor?.nome || "?"} className="mt-0.5 size-6 text-[0.625rem]" />
              <div className="min-w-0">
                <p className="text-[0.7188rem] text-slate-500"><strong className="font-medium text-slate-700">{primeiroNome(o.autor?.nome) || "—"}</strong> · {dataHora(o.createdAt)}</p>
                <p className="whitespace-pre-wrap text-[0.8125rem] text-slate-800">{o.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Cartao>
  );
};

const Historico = ({ a }) => (
  <Cartao>
    {a.historico.length === 0 ? <p className="px-4 py-3 text-[0.8125rem] text-slate-500">Nenhuma alteração registrada.</p> : (
      <ol className="relative mx-4 my-3 space-y-3 border-l border-slate-200 pl-4">
        {a.historico.map((h) => (
          <li key={h.id} className="relative">
            <span className="absolute -left-[1.3125rem] top-1.5 size-2 rounded-full bg-slate-300 ring-2 ring-white" aria-hidden />
            <p className="text-[0.8125rem] text-slate-800 first-letter:uppercase">{h.acao.replaceAll("_", " ").toLowerCase()}</p>
            <p className="text-[0.7188rem] text-slate-500">{h.Usuario?.nome || "sistema"} · {dataHora(h.createdAt)}</p>
          </li>
        ))}
      </ol>
    )}
  </Cartao>
);

// Link de pagamento para a equipe mandar ao aluno (venda pelo WhatsApp).
const ModalLinkPagamento = ({ aluno, aoFechar }) => {
  const avisar = useAviso();
  const { dados: planos } = useApi("/admin/planos");
  const [escolha, setEscolha] = useState("");
  const [cupom, setCupom] = useState("");
  const [gerando, setGerando] = useState(false);
  const [link, setLink] = useState(null);
  const opcoes = (planos || []).filter((p) => p.ativo).flatMap((p) => p.opcoes.map((o) => ({ chave: `${p.id}:${o.forma}`, plano: p, opcao: o })));
  const sel = opcoes.find((o) => o.chave === escolha);
  const gerar = async () => {
    setGerando(true);
    try {
      const r = await api.post(`/admin/alunos/${aluno.id}/link-pagamento`, { planoId: sel.plano.id, forma: sel.opcao.forma, cupom: cupom || undefined });
      setLink(r.checkoutUrl);
    } catch (e) { avisar(e.message, "erro"); } finally { setGerando(false); }
  };
  const zap = link && linkWhatsApp(aluno.telefone, `Olá, ${primeiroNome(aluno.nome)}! Segue o link para concluir sua matrícula na Mentoria Aprova (${sel?.plano.nome}): ${link}`);
  return (
    <Modal aberto aoFechar={aoFechar} titulo="Link de pagamento"
      rodape={link ? <Botao variante="secundario" onClick={aoFechar}>Fechar</Botao> : <><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao onClick={gerar} carregando={gerando} disabled={!sel}>Gerar link</Botao></>}>
      {!link ? (
        <div className="space-y-4">
          <Selecao rotulo="Plano e forma de pagamento" value={escolha} onChange={(e) => setEscolha(e.target.value)}>
            <option value="">Escolha…</option>
            {opcoes.map((o) => { const d = descreverOpcao(o.opcao, o.plano); return <option key={o.chave} value={o.chave}>{o.plano.nome} — {d.titulo}</option>; })}
          </Selecao>
          {sel && <p className="text-[0.75rem] text-slate-500">{descreverOpcao(sel.opcao, sel.plano).detalhe}</p>}
          <Campo rotulo="Cupom (opcional)" value={cupom} onChange={(e) => setCupom(e.target.value.toUpperCase())} />
          <p className="text-[0.75rem] text-slate-500">O acesso é liberado sozinho quando o banco confirmar o pagamento.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="break-all rounded-md bg-slate-50 px-3 py-2 font-mono text-[0.75rem] text-marinho-800 ring-1 ring-slate-200">{link}</p>
          <div className="flex flex-wrap gap-2">
            <Botao tamanho="sm" variante="secundario" icone={Copy} onClick={() => navigator.clipboard.writeText(link).then(() => avisar("Link copiado."), () => avisar("Não foi possível copiar. Selecione o link e copie manualmente.", "erro"))}>Copiar</Botao>
            {zap && <a href={zap} target="_blank" rel="noopener noreferrer" className="inline-flex h-7 items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 text-[0.8125rem] font-medium text-white hover:bg-emerald-700"><MessageCircle className="size-3.5" aria-hidden /> Enviar no WhatsApp</a>}
          </div>
        </div>
      )}
    </Modal>
  );
};

const AlunoDetalhe = () => {
  const { id } = useParams();
  const avisar = useAviso();
  const [params, setParams] = useSearchParams();
  const aba = params.get("aba") || "progresso";
  const [link, setLink] = useState(null);
  const [cobrar, setCobrar] = useState(false);
  const { dados: a, erro, carregando, recarregar } = useApi(`/admin/alunos/${id}`);

  const resumo = useMemo(() => {
    if (!a) return null;
    const media = (l) => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : null);
    return {
      progresso: media(a.progresso.map((p) => p.progresso.percentual)),
      notaMedia: media(a.avaliacoes.map((v) => Number(v.percentual))),
      aprovadas: a.avaliacoes.filter((v) => v.aprovado).length,
    };
  }, [a]);

  if (carregando && !a) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const u = a.usuario;
  const bloqueado = u.status === "bloqueado";
  const zap = linkWhatsApp(u.telefone, `Olá, ${primeiroNome(u.nome)}! Aqui é da Mentoria Aprova.`);

  const alternarStatus = async () => {
    if (!bloqueado && !window.confirm(`Bloquear o acesso de ${u.nome}? As sessões abertas serão encerradas.`)) return;
    try { await api.post(`/admin/alunos/${id}/status`, { status: bloqueado ? "ativo" : "bloqueado" }); avisar(bloqueado ? "Acesso liberado." : "Acesso bloqueado e sessões encerradas."); recarregar(); } catch (e) { avisar(e.message, "erro"); }
  };
  const gerarLink = async () => {
    try { setLink(await api.post(`/admin/alunos/${u.id}/link-senha`)); } catch (e) { avisar(e.message, "erro"); }
  };

  const abas = [
    { valor: "progresso", rotulo: "Progresso" },
    { valor: "avaliacoes", rotulo: "Avaliações", contagem: a.avaliacoes.length },
    { valor: "cadastro", rotulo: "Cadastro" },
    { valor: "financeiro", rotulo: "Financeiro" },
    { valor: "observacoes", rotulo: "Observações", contagem: a.observacoes.length },
    { valor: "historico", rotulo: "Histórico" },
  ];
  const conteudo = {
    progresso: <Progresso a={a} recarregar={recarregar} />,
    avaliacoes: <Avaliacoes a={a} />,
    cadastro: <Cadastro a={a} recarregar={recarregar} />,
    financeiro: <Financeiro a={a} />,
    observacoes: <Observacoes a={a} recarregar={recarregar} />,
    historico: <Historico a={a} />,
  }[aba] || null;

  return (
    <div className="space-y-4">
      <Link to="/admin/alunos" className="inline-flex items-center gap-1 text-[0.7812rem] font-medium text-slate-500 hover:text-marinho-800"><ArrowLeft className="size-3.5" aria-hidden /> Alunos</Link>

      <header className="flex flex-wrap items-center gap-3">
        <Iniciais nome={u.nome} className="size-11 text-sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-lg font-semibold tracking-tight text-marinho-900">{u.nome}</h1>
            <Selo tom={bloqueado ? "perigo" : "sucesso"}>{bloqueado ? "Bloqueado" : "Ativo"}</Selo>
            {u.papel !== "ALUNO" && <Selo tom="info">{PAPEL[u.papel]}</Selo>}
          </div>
          <p className="truncate text-[0.7812rem] text-slate-500">{[u.email, u.telefone && telefone(u.telefone)].filter(Boolean).join(" · ")} · {u.origem === "legado" ? "veio do sistema antigo" : `cadastro em ${data(u.createdAt)}`}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {zap && <a href={zap} target="_blank" rel="noopener noreferrer" className="inline-flex h-7 items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 text-[0.8125rem] font-medium text-white hover:bg-emerald-700"><MessageCircle className="size-3.5" aria-hidden /> WhatsApp</a>}
          <a href={`mailto:${u.email}`} className="inline-flex h-7 items-center gap-1.5 rounded-md bg-white px-2.5 text-[0.8125rem] font-medium text-marinho-900 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"><Mail className="size-3.5" aria-hidden /> E-mail</a>
          <Botao tamanho="sm" variante="secundario" icone={CreditCard} onClick={() => setCobrar(true)}>Link de pagamento</Botao>
          <Botao tamanho="sm" variante="secundario" icone={KeyRound} onClick={gerarLink}>Link de senha</Botao>
          <Botao tamanho="sm" variante={bloqueado ? "secundario" : "fantasma"} icone={bloqueado ? Unlock : Ban} onClick={alternarStatus} className={bloqueado ? "" : "text-red-600 hover:bg-red-50"}>{bloqueado ? "Desbloquear" : "Bloquear"}</Botao>
        </div>
      </header>
      {cobrar && <ModalLinkPagamento aluno={u} aoFechar={() => setCobrar(false)} />}

      {link && (
        <div className="flex flex-wrap items-center gap-2 rounded-md bg-marinho-50 px-3 py-2 text-[0.7812rem] ring-1 ring-marinho-100">
          <span className="text-marinho-800">Link único, válido por {link.validoPorHoras} h:</span>
          <input readOnly value={link.link} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 rounded bg-white px-2 py-1 font-mono text-[0.7188rem] ring-1 ring-slate-200" aria-label="Link de redefinição" />
          <Botao tamanho="sm" variante="secundario" icone={Copy} onClick={() => navigator.clipboard.writeText(link.link).then(() => avisar("Link copiado."), () => avisar("Não foi possível copiar. Selecione o link e copie manualmente.", "erro"))}>Copiar</Botao>
        </div>
      )}

      <FaixaNumeros>
        <Numero rotulo="Progresso" valor={resumo.progresso === null ? "—" : pct(resumo.progresso)} detalhe={`${a.progresso.length} mentoria(s)`} />
        <Numero rotulo="Nota média" valor={pct(resumo.notaMedia)} detalhe={`${resumo.aprovadas}/${a.avaliacoes.length} aprovadas`} tom={resumo.notaMedia !== null && resumo.notaMedia < 70 ? "perigo" : undefined} />
        <Numero rotulo="Sequência" valor={`${a.gamificacao.sequencia} dia${a.gamificacao.sequencia === 1 ? "" : "s"}`} detalhe={`nível ${a.gamificacao.nivel} · ${a.gamificacao.xp} XP`} tom="ouro" />
        <Numero rotulo="Último acesso" valor={relativo(u.ultimoAcessoEm)} detalhe={u.ultimoAcessoEm ? dataHora(u.ultimoAcessoEm) : "nunca entrou"} />
      </FaixaNumeros>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-3">
          <Abas abas={abas} valor={aba} onChange={(v) => setParams(v === "progresso" ? {} : { aba: v }, { replace: true })} />
          {conteudo}
        </div>
        <aside className="space-y-4">
          {a.gamificacao.calendario?.length > 0 && (
            <Cartao className="p-3.5">
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-[0.8125rem] font-semibold text-marinho-900">Constância</h2>
                <span className="text-[0.7188rem] text-slate-500">{a.gamificacao.diasEstudados84} de 84 dias</span>
              </div>
              <div className="overflow-x-auto"><MapaCalor calendario={a.gamificacao.calendario} /></div>
            </Cartao>
          )}
          <Matriculas a={a} recarregar={recarregar} />
        </aside>
      </div>
    </div>
  );
};

export default AlunoDetalhe;
