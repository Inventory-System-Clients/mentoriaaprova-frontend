import { useState } from "react";
import { KeyRound, Pencil, Plus, Receipt, Tag, Wallet } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { Abas, AreaTexto, Alternador, Botao, Campo, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Iniciais, Modal, Segmentos, Selecao, Selo, Vazio, useAviso, cx } from "../../components/ui";
import { data, dinheiro } from "../../utils/formato";
import { descreverOpcao } from "../../components/planos/Planos";

const Credenciais = () => {
  const avisar = useAviso();
  const { dados, recarregar } = useApi("/admin/financeiro/credenciais");
  const [f, setF] = useState({ accessToken: "", webhookSecret: "" });
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    setSalvando(true);
    try { await api.put("/admin/financeiro/credenciais", f); setF({ accessToken: "", webhookSecret: "" }); avisar("Credenciais salvas (cifradas)."); recarregar(); } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  return (
    <Cartao>
      <CabecalhoCartao titulo="Mercado Pago" icone={KeyRound} descricao="Usado quando o banco escolhido é o Mercado Pago. As chaves ficam cifradas no banco e nunca voltam para o navegador." acao={dados && <Selo tom={dados.configurado ? "sucesso" : "alerta"}>{dados.configurado ? `Conectado (${dados.ambiente})` : "Não configurado"}</Selo>} />
      <div className="grid gap-4 p-4 sm:grid-cols-2">
        <Campo rotulo="Access Token" type="password" autoComplete="off" placeholder={dados?.accessToken || "APP_USR-..."} value={f.accessToken} onChange={(e) => setF({ ...f, accessToken: e.target.value })} ajuda="Mercado Pago › Suas integrações › Credenciais de produção." />
        <Campo rotulo="Assinatura secreta do webhook" type="password" autoComplete="off" placeholder={dados?.webhookSecretConfigurado ? "•••• configurada" : ""} value={f.webhookSecret} onChange={(e) => setF({ ...f, webhookSecret: e.target.value })} ajuda="Mercado Pago › Webhooks › Assinatura secreta." />
        <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 sm:col-span-2">
          URL do webhook para cadastrar no Mercado Pago (eventos: Planos e assinaturas, Pagamentos): <code className="break-all font-mono text-marinho-800">{dados?.webhookUrl}</code>
        </div>
        <div><Botao onClick={salvar} carregando={salvando} disabled={!f.accessToken && !f.webhookSecret}>Salvar credenciais</Botao></div>
      </div>
    </Cartao>
  );
};

// Banco das vendas novas + credenciais da SumUp.
const Integracao = () => {
  const avisar = useAviso();
  const { dados, recarregar } = useApi("/admin/financeiro/sumup");
  const [f, setF] = useState({ apiKey: "", merchantCode: "" });
  const [salvando, setSalvando] = useState(null);
  const [teste, setTeste] = useState(null);
  const testar = async () => {
    setSalvando("testar");
    try { setTeste(await api.post("/admin/financeiro/sumup/testar")); } catch (e) { setTeste({ ok: false, motivo: e.message }); } finally { setSalvando(null); }
  };
  const trocarBanco = async (provedor) => {
    setSalvando("banco");
    try { await api.put("/admin/configuracoes/pagamentos", { provedor }); avisar(`Vendas novas pela ${provedor === "sumup" ? "SumUp" : "Mercado Pago"}.`); recarregar(); } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(null); }
  };
  const salvar = async () => {
    setSalvando("chaves");
    try {
      const r = await api.put("/admin/financeiro/sumup", f);
      setF({ apiKey: "", merchantCode: "" });
      avisar(r.provedor === "sumup" ? "Credenciais salvas. A SumUp é o banco das vendas." : "Credenciais da SumUp salvas. O banco das vendas continua o Mercado Pago; troque acima se quiser.");
      recarregar();
    } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(null); }
  };
  return (
    <div className="space-y-4">
      <Cartao>
        <CabecalhoCartao titulo="Banco das vendas" icone={Wallet} descricao="Vale para compras e assinaturas novas. As que já existem continuam no banco em que foram feitas." />
        <div className="flex flex-wrap items-center gap-3 p-4">
          <Segmentos rotulo="Banco" valor={dados?.provedor} onChange={trocarBanco} opcoes={[{ valor: "sumup", rotulo: "SumUp" }, { valor: "mercadopago", rotulo: "Mercado Pago" }]} />
          {salvando === "banco" && <span className="text-[0.75rem] text-slate-500">Salvando…</span>}
        </div>
      </Cartao>
      <Cartao>
        <CabecalhoCartao titulo="SumUp" icone={KeyRound} descricao="Pix, boleto e cartão. A cobrança mensal no cartão é feita pela plataforma com o cartão salvo na SumUp."
          acao={dados && <Selo tom={dados.configurado ? "sucesso" : "alerta"}>{dados.configurado ? `Conectada${dados.teste ? " (teste)" : ""}` : "Não configurada"}</Selo>} />
        <div className="grid gap-4 p-4 sm:grid-cols-2">
          <Campo rotulo="API key (chave secreta)" type="password" autoComplete="off" placeholder={dados?.apiKey || "sup_sk_..."} value={f.apiKey} onChange={(e) => setF({ ...f, apiKey: e.target.value })} ajuda="A chave SECRETA (começa com sup_sk_), em SumUp › Configurações › Para desenvolvedores › Toolkit › API Keys." />
          <Campo rotulo="Merchant code" autoComplete="off" placeholder={dados?.merchantCode || "Ex.: MXXXXXXX"} value={f.merchantCode} onChange={(e) => setF({ ...f, merchantCode: e.target.value })} ajuda="Código da conta, em Perfil da conta na SumUp." />
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 sm:col-span-2">
            Não é preciso cadastrar webhook no painel da SumUp: a plataforma informa este endereço em cada cobrança: <code className="break-all font-mono text-marinho-800">{dados?.webhookUrl}</code>
          </div>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Botao onClick={salvar} carregando={salvando === "chaves"} disabled={!f.apiKey && !f.merchantCode}>Salvar credenciais</Botao>
            <Botao variante="secundario" onClick={testar} carregando={salvando === "testar"} disabled={!dados?.configurado}>Testar conexão</Botao>
          </div>
          {teste && (
            <div className={cx("rounded-lg px-3 py-2 text-[0.8125rem] sm:col-span-2", teste.ok && teste.confere ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700")} role="status">
              {!teste.ok ? teste.motivo
                : !teste.confere ? `A chave funciona, mas é da conta ${teste.merchantCodeConta}${teste.empresa ? ` (${teste.empresa})` : ""}. O merchant code cadastrado é ${teste.merchantCodeCadastrado}. Corrija o merchant code para ${teste.merchantCodeConta}.`
                : `Conectado à conta ${teste.merchantCodeConta || teste.merchantCodeCadastrado}${teste.empresa ? ` · ${teste.empresa}` : ""}${teste.teste ? " · chave de TESTE" : ""}.`}
            </div>
          )}
        </div>
      </Cartao>
      <Credenciais />
    </div>
  );
};

const PLANO_VAZIO = {
  nome: "", descricao: "", valor: "", periodoMeses: 12, aceitaPix: true, aceitaBoleto: true, aceitaCartaoAvulso: true, parcelasMax: 1,
  temRecorrente: true, valorRecorrente: "", recorrenteFrequenciaMeses: 1, renovacaoAutomatica: true, mentoriaIds: [], beneficios: "", ativo: true,
};
const paraReais = (c) => (c ? (c / 100).toFixed(2).replace(".", ",") : "");
// Aceita "997,90", "1.174,80", "997.90" (teclado com ponto) e "1.174".
const paraCentavos = (v) => {
  let t = String(v || "").trim().replace(/[R$\s]/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const n = Number(t);
  return Number.isFinite(n) ? Math.round(n * 100) : NaN;
};
const previa = (v) => { const c = paraCentavos(v); return v && Number.isFinite(c) ? `= ${dinheiro(c)}` : v ? "Valor inválido" : undefined; };
const MESES = [1, 2, 3, 6, 12];

const EditorPlano = ({ plano, aoFechar, aoSalvar }) => {
  const avisar = useAviso();
  const { dados: mentorias } = useApi("/admin/mentorias");
  const [f, setF] = useState(() => (plano.id ? {
    ...plano, valor: paraReais(plano.valorCentavos), temRecorrente: Boolean(plano.recorrenteValorCentavos), valorRecorrente: paraReais(plano.recorrenteValorCentavos), beneficios: plano.beneficios.join("\n"),
  } : PLANO_VAZIO));
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    if (!Number.isFinite(paraCentavos(f.valor)) || (f.temRecorrente && !Number.isFinite(paraCentavos(f.valorRecorrente)))) return avisar("Confira os valores: use, por exemplo, 997,90.", "erro");
    const corpo = {
      ...f,
      valorCentavos: paraCentavos(f.valor),
      recorrenteValorCentavos: f.temRecorrente ? paraCentavos(f.valorRecorrente) : null,
      beneficios: String(f.beneficios).split("\n").map((b) => b.trim()).filter(Boolean),
    };
    setSalvando(true);
    try {
      if (plano.id) await api.put(`/admin/planos/${plano.id}`, corpo); else await api.post("/admin/planos", corpo);
      avisar("Plano salvo.");
      aoSalvar();
    } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  const avulso = f.aceitaPix || f.aceitaBoleto || f.aceitaCartaoAvulso;
  return (
    <Modal aberto aoFechar={aoFechar} titulo={plano.id ? "Editar plano" : "Novo plano"} largura="max-w-2xl" rodape={<><Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao><Botao onClick={salvar} carregando={salvando}>Salvar</Botao></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Nome" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} placeholder="Ex.: Mentoria Anual" />
        <Selecao rotulo="Acesso liberado por pagamento" value={f.periodoMeses} onChange={(e) => setF({ ...f, periodoMeses: Number(e.target.value) })}>
          {MESES.map((m) => <option key={m} value={m}>{m === 1 ? "1 mês" : m === 12 ? "1 ano" : `${m} meses`}</option>)}
        </Selecao>

        <fieldset className="space-y-3 rounded-lg p-3 ring-1 ring-slate-200 sm:col-span-2">
          <legend className="px-1 text-[0.8125rem] font-semibold text-marinho-900">Pagamento à vista (Pix, boleto ou cartão)</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo rotulo="Valor (R$)" inputMode="decimal" value={f.valor} onChange={(e) => setF({ ...f, valor: e.target.value })} placeholder="997,90" ajuda={previa(f.valor) || "Cobrado a cada período de acesso."} />
            <Selecao rotulo="Parcelas no cartão" value={f.parcelasMax} onChange={(e) => setF({ ...f, parcelasMax: Number(e.target.value) })} ajuda="Acima de 1x, o banco pode somar juros ao aluno, conforme a configuração da sua conta.">
              {[1, 2, 3, 4, 5, 6, 10, 12].map((n) => <option key={n} value={n}>{n === 1 ? "Só à vista" : `Até ${n}x`}</option>)}
            </Selecao>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {[["aceitaPix", "Pix"], ["aceitaBoleto", "Boleto"], ["aceitaCartaoAvulso", "Cartão"]].map(([k, r]) => (
              <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.checked })} /> {r}</label>
            ))}
          </div>
          {avulso && <Alternador rotulo="Gerar a renovação automaticamente" descricao="Alguns dias antes de vencer, o sistema cria a cobrança e manda o link por WhatsApp." marcado={f.renovacaoAutomatica} onChange={(v) => setF({ ...f, renovacaoAutomatica: v })} />}
        </fieldset>

        <fieldset className="space-y-3 rounded-lg p-3 ring-1 ring-slate-200 sm:col-span-2">
          <legend className="px-1 text-[0.8125rem] font-semibold text-marinho-900">Cobrança automática no cartão</legend>
          <Alternador rotulo="Oferecer cobrança recorrente no cartão" descricao="O cartão é cobrado sozinho todo período; não ocupa o limite do cartão. Ex.: 12x de R$ 97,90." marcado={f.temRecorrente} onChange={(v) => setF({ ...f, temRecorrente: v })} />
          {f.temRecorrente && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo rotulo="Valor de cada cobrança (R$)" inputMode="decimal" value={f.valorRecorrente} onChange={(e) => setF({ ...f, valorRecorrente: e.target.value })} placeholder="97,90" ajuda={previa(f.valorRecorrente)} />
              <Selecao rotulo="Cobrar a cada" value={f.recorrenteFrequenciaMeses} onChange={(e) => setF({ ...f, recorrenteFrequenciaMeses: Number(e.target.value) })}>
                {MESES.map((m) => <option key={m} value={m}>{m === 1 ? "1 mês" : `${m} meses`}</option>)}
              </Selecao>
            </div>
          )}
        </fieldset>

        <AreaTexto className="sm:col-span-2" rotulo="Descrição" rows={2} value={f.descricao || ""} onChange={(e) => setF({ ...f, descricao: e.target.value })} />
        <AreaTexto className="sm:col-span-2" rotulo="Benefícios (um por linha)" rows={3} value={f.beneficios} onChange={(e) => setF({ ...f, beneficios: e.target.value })} />
        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 text-sm font-medium text-slate-700">Mentorias liberadas (nenhuma marcada = todas)</legend>
          <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg p-2 ring-1 ring-slate-200">
            {mentorias?.map((m) => (
              <label key={m.id} className="flex items-center gap-2 px-2 py-1 text-sm">
                <input type="checkbox" checked={f.mentoriaIds.includes(m.id)} onChange={(e) => setF({ ...f, mentoriaIds: e.target.checked ? [...f.mentoriaIds, m.id] : f.mentoriaIds.filter((x) => x !== m.id) })} /> {m.nome}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="sm:col-span-2"><Alternador rotulo="Plano disponível para venda" descricao="Aparece na página pública de planos e na tela Assinatura do aluno." marcado={f.ativo} onChange={(v) => setF({ ...f, ativo: v })} /></div>
      </div>
    </Modal>
  );
};

const Cupons = () => {
  const avisar = useAviso();
  const { dados, recarregar } = useApi("/admin/cupons");
  const [f, setF] = useState({ codigo: "", tipo: "percentual", valor: "", validoAte: "", usosMaximos: "" });
  const criar = async () => {
    try {
      await api.post("/admin/cupons", { ...f, valor: f.tipo === "fixo" ? Math.round(Number(f.valor.replace(",", ".")) * 100) : Number(f.valor), validoAte: f.validoAte || null, usosMaximos: f.usosMaximos || null });
      setF({ codigo: "", tipo: "percentual", valor: "", validoAte: "", usosMaximos: "" });
      recarregar();
    } catch (e) { avisar(e.message, "erro"); }
  };
  const alternar = async (c) => { await api.put(`/admin/cupons/${c.id}`, { ...c, ativo: !c.ativo }).catch((e) => avisar(e.message, "erro")); recarregar(); };
  return (
    <Cartao>
      <CabecalhoCartao titulo="Cupons" icone={Tag} />
      <div className="grid grid-cols-2 gap-3 border-b border-slate-100 p-4 sm:grid-cols-7">
        <Campo className="col-span-2" rotulo="Código" value={f.codigo} onChange={(e) => setF({ ...f, codigo: e.target.value.toUpperCase() })} />
        <Selecao rotulo="Tipo" value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}><option value="percentual">%</option><option value="fixo">R$</option></Selecao>
        <Campo rotulo={f.tipo === "fixo" ? "Desconto (R$)" : "Desconto (%)"} inputMode="decimal" value={f.valor} onChange={(e) => setF({ ...f, valor: e.target.value })} />
        <Campo rotulo="Válido até" type="date" value={f.validoAte} onChange={(e) => setF({ ...f, validoAte: e.target.value })} />
        <Campo rotulo="Limite de usos" type="number" min="1" value={f.usosMaximos} onChange={(e) => setF({ ...f, usosMaximos: e.target.value })} placeholder="Sem limite" />
        <div className="flex items-end"><Botao onClick={criar} disabled={!f.codigo || !f.valor} className="w-full">Criar</Botao></div>
      </div>
      {!dados?.length ? <p className="px-4 py-3 text-sm text-slate-500">Nenhum cupom.</p> : (
        <ul className="divide-y divide-slate-100">
          {dados.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.75rem] font-semibold text-marinho-900">{c.codigo}</code>
                <span className="truncate text-slate-600">{c.tipo === "percentual" ? `${c.valor}% off` : `${dinheiro(c.valor)} off`} · {c.usos}{c.usosMaximos ? `/${c.usosMaximos}` : ""} uso(s){c.validoAte ? ` · até ${data(c.validoAte)}` : ""}</span>
              </span>
              <button type="button" onClick={() => alternar(c)} title={c.ativo ? "Clique para desativar" : "Clique para ativar"}><Selo tom={c.ativo ? "sucesso" : "neutro"}>{c.ativo ? "Ativo" : "Inativo"}</Selo></button>
            </li>
          ))}
        </ul>
      )}
    </Cartao>
  );
};

const TOM = { approved: "sucesso", paga: "sucesso", ativa: "sucesso", pendente: "alerta", pending: "alerta", pausada: "alerta", atrasada: "alerta", inadimplente: "perigo", rejected: "perigo", refunded: "perigo", cancelada: "neutro", encerrada: "neutro", expirada: "neutro", estornada: "perigo" };
const ROTULO = { approved: "Aprovado", paga: "Paga", ativa: "Ativa", pendente: "Pendente", pending: "Pendente", pausada: "Pausada", atrasada: "Em atraso", inadimplente: "Bloqueada", rejected: "Recusado", refunded: "Estornado", cancelada: "Cancelada", encerrada: "Encerrada", expirada: "Expirada", estornada: "Estornada", in_process: "Em análise" };

const LinhaPessoa = ({ nome, titulo, detalhe, valor, status }) => (
  <li className="flex items-center gap-3 px-4 py-2">
    <Iniciais nome={nome} className="size-7 text-[0.625rem]" />
    <div className="min-w-0 flex-1">
      <p className="truncate text-[0.8125rem] text-slate-800">{titulo}</p>
      <p className="truncate text-[0.7188rem] text-slate-500">{detalhe}</p>
    </div>
    <span className="text-[0.8125rem] font-medium tabular-nums text-marinho-900">{valor}</span>
    <Selo tom={TOM[status]} className="w-24 justify-center">{ROTULO[status] || status}</Selo>
  </li>
);

const Financeiro = () => {
  const [aba, setAba] = useState("planos");
  const [editando, setEditando] = useState(null);
  const { dados: planos, erro, carregando, recarregar } = useApi("/admin/planos");
  const { dados: assinaturas, erro: erroAss, recarregar: recAss } = useApi(aba === "assinaturas" ? "/admin/assinaturas?porPagina=50" : null);
  const { dados: pagamentos, erro: erroPag, recarregar: recPag } = useApi(aba === "pagamentos" ? "/admin/pagamentos?porPagina=50" : null);
  const { dados: cobrancas, erro: erroCob, recarregar: recCob } = useApi(aba === "cobrancas" ? "/admin/cobrancas?porPagina=50" : null);
  if (carregando && !planos) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Financeiro" descricao="O acesso só é liberado quando o banco (SumUp ou Mercado Pago) confirma o pagamento. Página pública de compra: /planos." acoes={aba === "planos" && <Botao icone={Plus} onClick={() => setEditando({})}>Novo plano</Botao>} />
      <Abas valor={aba} onChange={setAba} abas={[
        { valor: "planos", rotulo: "Planos e cupons", contagem: planos.length },
        { valor: "assinaturas", rotulo: "Assinaturas" },
        { valor: "cobrancas", rotulo: "Cobranças (Pix/boleto)" },
        { valor: "pagamentos", rotulo: "Pagamentos" },
        { valor: "integracao", rotulo: "Integração" },
      ]} />
      {aba === "planos" && (
        <>
          {planos.length === 0 ? <Cartao><Vazio icone={Tag} titulo="Nenhum plano cadastrado" descricao="Crie os planos de assinatura com os valores definidos pela escola." acao={<Botao icone={Plus} onClick={() => setEditando({})}>Criar plano</Botao>} /></Cartao> : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {planos.map((p) => (
                <Cartao key={p.id} as="button" type="button" onClick={() => setEditando(p)} className={cx("group p-4 text-left transition-shadow hover:ring-slate-300", !p.ativo && "opacity-70")}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 truncate text-[0.8125rem] font-semibold text-marinho-900">{p.nome}</p>
                    <Selo tom={p.ativo ? "sucesso" : "neutro"}>{p.ativo ? "À venda" : "Inativo"}</Selo>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {p.opcoes.map((o) => {
                      const d = descreverOpcao(o, p);
                      return <li key={o.forma}><p className="text-[0.9375rem] font-semibold tracking-tight text-marinho-900">{d.titulo}</p><p className="text-[0.6875rem] text-slate-500">{d.detalhe}</p></li>;
                    })}
                  </ul>
                  <div className="mt-3 flex items-center justify-between text-[0.7188rem] text-slate-500">
                    <span>{p.mentoriaIds.length ? `${p.mentoriaIds.length} mentoria(s)` : "Todas as mentorias"} · {p.beneficios.length} benefício(s)</span>
                    <Pencil className="size-3.5 text-slate-300 group-hover:text-slate-600" aria-hidden />
                  </div>
                </Cartao>
              ))}
            </div>
          )}
          <Cupons />
        </>
      )}
      {aba === "assinaturas" && (
        <Cartao>
          {erroAss ? <ErroCarga erro={erroAss} tentarDeNovo={recAss} /> : !assinaturas ? <div className="h-40" /> : !assinaturas.itens.length ? <Vazio icone={Receipt} titulo="Nenhuma assinatura ainda" descricao="Assim que um aluno assinar, ela aparece aqui." /> : (
            <ul className="divide-y divide-slate-100">{assinaturas.itens.map((s) => <LinhaPessoa key={s.id} nome={s.Usuario?.nome} titulo={s.Usuario?.nome} detalhe={`${s.Plano?.nome || "—"} · ${s.forma === "avulso" ? "Pix/boleto/cartão" : "cartão recorrente"}${s.validoAte ? ` · acesso até ${data(s.validoAte)}` : ` · desde ${data(s.createdAt)}`}`} valor={dinheiro(s.valorCentavos)} status={s.status} />)}</ul>
          )}
        </Cartao>
      )}
      {aba === "cobrancas" && (
        <Cartao>
          {erroCob ? <ErroCarga erro={erroCob} tentarDeNovo={recCob} /> : !cobrancas ? <div className="h-40" /> : !cobrancas.itens.length ? <Vazio icone={Receipt} titulo="Nenhuma cobrança ainda" descricao="Compras e renovações no Pix, boleto ou cartão à vista aparecem aqui." /> : (
            <ul className="divide-y divide-slate-100">{cobrancas.itens.map((c) => <LinhaPessoa key={c.id} nome={c.Usuario?.nome} titulo={c.Usuario?.nome} detalhe={`${c.descricao || "—"}${c.venceEm ? ` · vence ${data(c.venceEm)}` : ""}${c.pagaEm ? ` · paga ${data(c.pagaEm)}` : ""}`} valor={dinheiro(c.valorCentavos)} status={c.status} />)}</ul>
          )}
        </Cartao>
      )}
      {aba === "pagamentos" && (
        <Cartao>
          {erroPag ? <ErroCarga erro={erroPag} tentarDeNovo={recPag} /> : !pagamentos ? <div className="h-40" /> : !pagamentos.itens.length ? <Vazio icone={Receipt} titulo="Nenhum pagamento ainda" /> : (
            <ul className="divide-y divide-slate-100">{pagamentos.itens.map((p) => <LinhaPessoa key={p.id} nome={p.Usuario?.nome} titulo={p.Usuario?.nome} detalhe={`${p.metodo || "—"} · ${data(p.pagoEm || p.createdAt)}`} valor={dinheiro(p.valorCentavos)} status={p.status} />)}</ul>
          )}
        </Cartao>
      )}
      {aba === "integracao" && <Integracao />}
      {editando && <EditorPlano plano={editando} aoFechar={() => setEditando(null)} aoSalvar={() => { setEditando(null); recarregar(); }} />}
    </div>
  );
};

export default Financeiro;
