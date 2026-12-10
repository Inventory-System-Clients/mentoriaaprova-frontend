import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, PlugZap, Play, RotateCcw, Send, X } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import {
  Abas, Alternador, AreaTexto, Botao, Campo, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, FaixaNumeros, Numero,
  Segmentos, Selo, Vazio, cx, useAviso,
} from "../../components/ui";
import { Aprovinho } from "../../components/mascote/Aprovinho";
import { dataHora, numero, relativo } from "../../utils/formato";

const TIPOS = {
  saudade: "Saudade", boas_vindas: "Boas-vindas", notas_baixas: "Notas baixas", parabens: "Parabéns", duvida: "Dúvida respondida", teste: "Teste",
  cobranca_renovacao: "Renovação", cobranca_atraso: "Pagamento em atraso", cobranca_atraso_cartao: "Cartão em atraso", cobranca_recusada: "Cartão recusado",
  cobranca_bloqueio: "Acesso bloqueado", cobranca_confirmada: "Pagamento confirmado",
};
const HUMOR_DO_TIPO = {
  saudade: "saudade", boas_vindas: "tranquilo", notas_baixas: "preocupado", parabens: "radiante", duvida: "feliz", teste: "feliz",
  cobranca_renovacao: "tranquilo", cobranca_atraso: "preocupado", cobranca_atraso_cartao: "preocupado", cobranca_recusada: "preocupado", cobranca_bloqueio: "triste", cobranca_confirmada: "radiante",
};
const STATUS = {
  pendente: ["Na fila", "info"], enviada: ["Enviada", "sucesso"], simulada: ["Simulada", "neutro"], erro: ["Erro", "perigo"], cancelada: ["Cancelada", "alerta"],
};

// Balão estilo WhatsApp (negrito/itálico com * e _ como no app).
const Balao = ({ texto }) => (
  <div className="max-w-xl rounded-lg rounded-tl-none bg-[#e7fbd8] px-3 py-2 text-[0.8125rem] leading-relaxed text-slate-800 shadow-sm ring-1 ring-emerald-900/5">
    {texto.split("\n").map((linha, i) => (
      <p key={i} className={cx(!linha && "h-2", linha.startsWith("_") && "text-[0.75rem] italic text-slate-500")}>{linha.replace(/^_|_$/g, "")}</p>
    ))}
  </div>
);

// ------------------------------------------------------------- mensagens
const Mensagens = () => {
  const avisar = useAviso();
  const [status, setStatus] = useState("");
  const { dados, erro, carregando, recarregar } = useApi(`/admin/whatsapp/mensagens${status ? `?status=${status}` : ""}`, { manterAnterior: true });
  const [aberta, setAberta] = useState(null);
  const acao = async (m, a) => {
    try { await api.post(`/admin/whatsapp/mensagens/${m.id}/${a}`); avisar(a === "cancelar" ? "Mensagem cancelada." : "Mensagem voltou para a fila."); recarregar(); } catch (e) { avisar(e.message, "erro"); }
  };
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <div className="space-y-3">
      <Segmentos rotulo="Situação" valor={status} onChange={setStatus} opcoes={[
        { valor: "", rotulo: "Todas" }, { valor: "pendente", rotulo: "Na fila" }, { valor: "enviada", rotulo: "Enviadas" },
        { valor: "simulada", rotulo: "Simuladas" }, { valor: "erro", rotulo: "Com erro" },
      ]} />
      {dados.itens.length === 0 ? <Cartao><Vazio titulo="Nenhuma mensagem ainda" descricao="Quando o Aprovinho começar, o histórico aparece aqui." /></Cartao> : (
        <Cartao>
          <ul className="divide-y divide-slate-100">
            {dados.itens.map((m) => {
              const [rotulo, tom] = STATUS[m.status] || [m.status, "neutro"];
              return (
                <li key={m.id}>
                  <div className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                    <Aprovinho humor={HUMOR_DO_TIPO[m.tipo] || "feliz"} tamanho={28} className="shrink-0" />
                    <button type="button" onClick={() => setAberta(aberta === m.id ? null : m.id)} className="min-w-0 flex-1 basis-56 text-left">
                      <p className="truncate text-[0.8125rem] font-medium text-marinho-900">
                        {m.Usuario ? m.Usuario.nome : `…${m.telefone.slice(-4)}`} <span className="font-normal text-slate-400">· {TIPOS[m.tipo] || m.tipo}</span>
                      </p>
                      <p className="truncate text-[0.7188rem] text-slate-500">{m.erro || m.texto.split("\n")[0]}</p>
                    </button>
                    <span className="text-[0.7188rem] text-slate-400" title={dataHora(m.enviadaEm || m.createdAt)}>{relativo(m.enviadaEm || m.createdAt)}</span>
                    <Selo tom={tom}>{rotulo}</Selo>
                    {m.status === "pendente" && <Botao tamanho="sm" variante="fantasma" icone={X} onClick={() => acao(m, "cancelar")} aria-label="Cancelar" />}
                    {m.status === "erro" && <Botao tamanho="sm" variante="fantasma" icone={RotateCcw} onClick={() => acao(m, "reenviar")}>Reenviar</Botao>}
                  </div>
                  {aberta === m.id && (
                    <div className="bg-[#efeae2]/60 px-4 py-3">
                      <Balao texto={m.texto} />
                      {m.Usuario && <Link to={`/admin/alunos/${m.Usuario.id}`} className="mt-2 inline-block text-[0.75rem] font-medium text-marinho-700 hover:underline">Ver ficha do aluno</Link>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Cartao>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- prévia
const Previa = ({ regras }) => {
  const { dados, erro, carregando, recarregar } = useApi("/admin/whatsapp/previa");
  const [tipo, setTipo] = useState("");
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const contagem = dados.plano.reduce((a, p) => ({ ...a, [p.tipo]: (a[p.tipo] || 0) + 1 }), {});
  const lista = dados.plano.filter((p) => !tipo || p.tipo === tipo);
  return (
    <div className="space-y-3">
      <p className="text-[0.8125rem] text-slate-600">
        Se o Aprovinho rodasse agora, <strong className="text-marinho-900">{numero(dados.plano.length)} alunos</strong> receberiam mensagem (de {numero(dados.alunosAnalisados)} ativos com telefone).
        {dados.ignorados.naoQuer > 0 && ` ${dados.ignorados.naoQuer} desativaram as mensagens.`}
        {dados.ignorados.limiteSemana > 0 && ` ${dados.ignorados.limiteSemana} já atingiram o limite de ${regras.maxPorAlunoSemana} por semana.`}
        {" "}Cada mensagem sai uma vez só por situação.
      </p>
      {dados.plano.length > 0 && (
        <Segmentos rotulo="Tipo" valor={tipo} onChange={setTipo} opcoes={[{ valor: "", rotulo: "Todas", contagem: dados.plano.length }, ...Object.entries(contagem).map(([t, n]) => ({ valor: t, rotulo: TIPOS[t] || t, contagem: n }))]} />
      )}
      {lista.length === 0 ? <Cartao><Vazio titulo="Ninguém para avisar agora" descricao="Todos os alunos estão em dia ou já receberam a mensagem desta situação." /></Cartao> : (
        <div className="grid gap-3 lg:grid-cols-2">
          {lista.slice(0, 60).map((p) => (
            <Cartao key={p.referencia} className="space-y-2 p-3">
              <div className="flex items-center gap-2">
                <Aprovinho humor={HUMOR_DO_TIPO[p.tipo]} tamanho={26} />
                <Link to={`/admin/alunos/${p.usuarioId}`} className="truncate text-[0.8125rem] font-medium text-marinho-900 hover:underline">{p.nome || "Aluno"}</Link>
                <Selo className="ml-auto">{TIPOS[p.tipo]}</Selo>
              </div>
              <Balao texto={p.texto} />
            </Cartao>
          ))}
        </div>
      )}
      {lista.length > 60 && <p className="text-center text-[0.75rem] text-slate-500">Mostrando 60 de {lista.length}.</p>}
    </div>
  );
};

// ---------------------------------------------------------------- regras
const CAMPOS = [
  ["ativo", "Aprovinho manda mensagens no WhatsApp", "b", "Desligado, nada é enviado nem entra na fila."],
  ["modoSimulacao", "Modo simulação", "b", "Gera e registra as mensagens, mas não envia. Use para conferir antes de ligar de verdade."],
  ["enviarSaudade", "Saudade: quem está sumido", "b", "Depois de alguns dias sem estudar (o mesmo limite do mascote), e de novo aos 7, 14 e 30 dias."],
  ["enviarNotasBaixas", "Notas baixas na semana", "b", "Média abaixo de 60% em duas ou mais provas, no máximo uma vez por semana."],
  ["enviarParabens", "Parabéns por sequência de estudo", "b", "Aos 7, 15, 30, 60 e 100 dias seguidos."],
  ["avisarDuvidaRespondida", "Avisar quando a dúvida for respondida", "b"],
  ["avisosCobranca", "Avisos de cobrança", "b", "Renovação com link, atraso, bloqueio e pagamento confirmado. Saem mesmo com o mascote desligado e não contam no limite semanal."],
  ["horaInicio", "Enviar a partir das (hora)", "n"],
  ["horaFim", "Parar de enviar às (hora)", "n"],
  ["maxPorAlunoSemana", "Máximo por aluno por semana", "n", "Não conta avisos de dúvida respondida."],
  ["maxPorDia", "Máximo de mensagens por dia (total)", "n"],
  ["segundosEntreEnvios", "Intervalo entre envios (segundos)", "n", "Envios muito rápidos podem fazer o WhatsApp bloquear o número."],
];

const Regras = ({ regras, aoSalvar }) => {
  const avisar = useAviso();
  const [f, setF] = useState(regras);
  const [salvando, setSalvando] = useState(false);
  useEffect(() => setF(regras), [regras]);
  const alterado = JSON.stringify(f) !== JSON.stringify(regras);
  const salvar = async () => {
    setSalvando(true);
    try { await api.put("/admin/configuracoes/whatsapp", f); avisar("Regras salvas."); aoSalvar(); } catch (e) { avisar(e.message, "erro"); } finally { setSalvando(false); }
  };
  return (
    <Cartao>
      <div className="divide-y divide-slate-100">
        {CAMPOS.map(([k, rotulo, tipo, ajuda]) => (
          <div key={k} className="px-4 py-3">
            {tipo === "b" ? <Alternador rotulo={rotulo} descricao={ajuda} marcado={Boolean(f[k])} onChange={(v) => setF({ ...f, [k]: v })} /> : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1"><p className="text-[0.8125rem] font-medium text-slate-800">{rotulo}</p>{ajuda && <p className="text-[0.75rem] text-slate-500">{ajuda}</p>}</div>
                <input type="number" min="0" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value === "" ? "" : Number(e.target.value) })} aria-label={rotulo}
                  className="h-9 w-24 rounded-md bg-white px-2.5 text-right text-[0.8125rem] tabular-nums ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-marinho-400" />
              </div>
            )}
          </div>
        ))}
      </div>
      {alterado && (
        <div className="sticky bottom-3 flex items-center justify-between gap-2 rounded-b-card border-t border-slate-100 bg-slate-50 px-4 py-2.5">
          <span className="text-[0.8125rem] text-slate-600">Alterações não salvas</span>
          <div className="flex gap-2"><Botao tamanho="sm" variante="secundario" onClick={() => setF(regras)}>Descartar</Botao><Botao tamanho="sm" onClick={salvar} carregando={salvando}>Salvar</Botao></div>
        </div>
      )}
    </Cartao>
  );
};

// --------------------------------------------------------------- conexão
const Conexao = ({ credenciais, aoSalvar }) => {
  const avisar = useAviso();
  const [f, setF] = useState({ url: credenciais.url, instancia: credenciais.instancia, apiKey: "" });
  const [teste, setTeste] = useState({ telefone: "", texto: "" });
  const [estado, setEstado] = useState(null);
  const [ocupado, setOcupado] = useState(null);
  const salvar = async () => {
    setOcupado("salvar");
    try { await api.put("/admin/whatsapp/credenciais", f); avisar("Conexão salva."); setF({ ...f, apiKey: "" }); aoSalvar(); } catch (e) { avisar(e.message, "erro"); } finally { setOcupado(null); }
  };
  const verificar = async () => {
    setOcupado("verificar");
    try { setEstado(await api.get("/admin/whatsapp/conexao")); } catch (e) { setEstado({ erro: e.message }); } finally { setOcupado(null); }
  };
  const testar = async () => {
    setOcupado("testar");
    try { await api.post("/admin/whatsapp/teste", teste); avisar("Mensagem de teste enviada."); } catch (e) { avisar(e.message, "erro"); } finally { setOcupado(null); }
  };
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Cartao>
        <CabecalhoCartao titulo="Evolution API" icone={PlugZap} descricao="O mesmo gateway de WhatsApp que o sistema antigo usava." />
        <div className="space-y-3 p-4">
          <Campo rotulo="URL da Evolution" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://evolution.seudominio.com.br" />
          <Campo rotulo="Instância" value={f.instancia} onChange={(e) => setF({ ...f, instancia: e.target.value })} />
          <Campo rotulo="API key" type="password" value={f.apiKey} onChange={(e) => setF({ ...f, apiKey: e.target.value })} placeholder={credenciais.apiKey || "Cole a chave"} ajuda={credenciais.apiKey ? "Deixe em branco para manter a chave atual." : "Fica guardada cifrada; ninguém consegue ler depois."} autoComplete="off" />
          <div className="flex flex-wrap items-center gap-2">
            <Botao onClick={salvar} carregando={ocupado === "salvar"}>Salvar conexão</Botao>
            <Botao variante="secundario" onClick={verificar} carregando={ocupado === "verificar"} disabled={!credenciais.configurado}>Verificar</Botao>
            {estado && (estado.erro ? <span className="text-[0.75rem] text-red-600">{estado.erro}</span> : (
              <span className={cx("inline-flex items-center gap-1 text-[0.75rem] font-medium", estado.conectado ? "text-emerald-600" : "text-amber-600")}>
                {estado.conectado ? <CheckCircle2 className="size-4" aria-hidden /> : <Loader2 className="size-4" aria-hidden />}
                {estado.conectado ? "Conectado ao WhatsApp" : `Instância ${estado.estado} — leia o QR code na Evolution`}
              </span>
            ))}
          </div>
        </div>
      </Cartao>
      <Cartao>
        <CabecalhoCartao titulo="Enviar mensagem de teste" icone={Send} descricao="Envia na hora, mesmo no modo simulação." />
        <div className="space-y-3 p-4">
          <Campo rotulo="WhatsApp (com DDD)" value={teste.telefone} onChange={(e) => setTeste({ ...teste, telefone: e.target.value })} placeholder="(85) 99999-9999" inputMode="tel" />
          <AreaTexto rotulo="Mensagem (opcional)" rows={3} value={teste.texto} onChange={(e) => setTeste({ ...teste, texto: e.target.value })} placeholder="Oi! Aqui é o Aprovinho…" />
          <Botao variante="secundario" icone={Send} onClick={testar} carregando={ocupado === "testar"} disabled={!credenciais.configurado || teste.telefone.replace(/\D/g, "").length < 10}>Enviar teste</Botao>
        </div>
      </Cartao>
    </div>
  );
};

// ------------------------------------------------------------------ página
const Whatsapp = () => {
  const avisar = useAviso();
  const [params, setParams] = useSearchParams();
  const aba = params.get("aba") || "mensagens";
  const { dados, erro, carregando, recarregar } = useApi("/admin/whatsapp");
  const [processando, setProcessando] = useState(false);
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const { credenciais, resumo, regras } = dados;
  const modo = !regras.ativo ? ["Desligado", "neutro"] : regras.modoSimulacao ? ["Simulação (não envia)", "alerta"] : ["Enviando", "sucesso"];
  const processar = async () => {
    setProcessando(true);
    try {
      const r = await api.post("/admin/whatsapp/processar");
      if (r.foraDoHorario) avisar(`Fora do horário de envio (${regras.horaInicio}h às ${regras.horaFim}h).`, "erro");
      else if (r.emAndamento) avisar("Já existe um envio em andamento.");
      else avisar(`${r.planejadas} nova(s) na fila · ${r.enviadas} ${r.simulacao ? "simulada(s)" : "enviada(s)"}${r.erros ? ` · ${r.erros} com erro` : ""}.`);
      recarregar();
    } catch (e) { avisar(e.message, "erro"); } finally { setProcessando(false); }
  };
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="WhatsApp do Aprovinho" descricao="O mascote manda mensagem para quem sumiu, para quem foi mal nas provas e para quem está mandando bem, no máximo algumas vezes por semana, e só para quem não desativou."
        acoes={<Botao variante="secundario" icone={Play} onClick={processar} carregando={processando} disabled={!credenciais.configurado && !regras.modoSimulacao}>Processar agora</Botao>} />
      <FaixaNumeros>
        <div className="flex items-center gap-3">
          <Aprovinho humor={regras.ativo ? "feliz" : "tranquilo"} tamanho={40} />
          <div className="min-w-0">
            <p className="text-[0.7188rem] text-slate-500">Situação</p>
            <Selo tom={modo[1]}>{modo[0]}</Selo>
            <p className="mt-0.5 truncate text-[0.6875rem] text-slate-400">{credenciais.configurado ? `Instância ${credenciais.instancia}` : "Conexão não configurada"}</p>
          </div>
        </div>
        <Numero rotulo="Na fila" valor={numero(resumo.pendentes)} />
        <Numero rotulo="Últimas 24 h" valor={numero(resumo.ultimas24h)} detalhe={`${numero(resumo.ultimos7d)} em 7 dias`} />
        <Numero rotulo="Com erro (7 dias)" valor={numero(resumo.erros)} tom={resumo.erros ? "perigo" : undefined} />
      </FaixaNumeros>
      {!credenciais.configurado && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-[0.8125rem] text-amber-800 ring-1 ring-amber-200">
          Para enviar de verdade, cadastre a Evolution API na aba <button type="button" className="font-semibold underline" onClick={() => setParams({ aba: "conexao" })}>Conexão</button>. Enquanto isso, dá para ver a prévia e usar o modo simulação.
        </p>
      )}
      <Abas valor={aba} onChange={(v) => setParams(v === "mensagens" ? {} : { aba: v }, { replace: true })} abas={[
        { valor: "mensagens", rotulo: "Mensagens" },
        { valor: "previa", rotulo: "Prévia de hoje" },
        { valor: "regras", rotulo: "Regras" },
        { valor: "conexao", rotulo: "Conexão" },
      ]} />
      {aba === "mensagens" && <Mensagens />}
      {aba === "previa" && <Previa regras={regras} />}
      {aba === "regras" && <Regras regras={regras} aoSalvar={recarregar} />}
      {aba === "conexao" && <Conexao credenciais={credenciais} aoSalvar={recarregar} />}
    </div>
  );
};

export default Whatsapp;
