import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Check, MessageCircle } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Segmentos, Vazio, cx, linkWhatsApp } from "../../components/ui";
import { primeiroNome, relativo, telefone } from "../../utils/formato";

const NIVEL = { critico: ["perigo", "Crítico"], alto: ["alerta", "Alto"], medio: ["info", "Médio"] };

// Mensagem pronta conforme o motivo: o atendente só revisa e envia.
const mensagem = (a) => {
  const nome = primeiroNome(a.nome);
  const sinais = a.sinais.join(" ").toLowerCase();
  if (sinais.includes("nunca")) return `Oi, ${nome}! Tudo bem? Seu acesso à Mentoria Aprova já está liberado. Quer ajuda para dar o primeiro passo? Te mostro por onde começar em 5 minutos.`;
  if (sinais.includes("reprova")) return `Oi, ${nome}! Vi que algumas provas não passaram ainda. Isso é normal no caminho — quer que a gente monte juntos um plano de revisão para essa etapa?`;
  if (sinais.includes("sem estudar")) return `Oi, ${nome}! Sentimos sua falta na mentoria. Aconteceu alguma coisa? Posso te ajudar a retomar com um plano curto para esta semana.`;
  return `Oi, ${nome}! Passando para saber como estão os estudos. Posso te ajudar em algo na mentoria?`;
};

const Risco = () => {
  const { dados, erro, carregando, recarregar } = useApi("/admin/risco");
  const [filtro, setFiltro] = useState("todos");
  const [contatados, setContatados] = useState(() => new Set(JSON.parse(sessionStorage.getItem("ma_contatados") || "[]")));
  const lista = useMemo(() => (dados || []).filter((a) => filtro === "todos" || a.nivel === filtro), [dados, filtro]);
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const contagem = (n) => dados.filter((a) => a.nivel === n).length;
  const marcar = (id) => setContatados((c) => {
    const n = new Set(c).add(id);
    sessionStorage.setItem("ma_contatados", JSON.stringify([...n]));
    return n;
  });
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Alunos em risco" descricao="Inatividade, reprovações seguidas e baixo aproveitamento. O WhatsApp já abre com uma mensagem pronta para o motivo." />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmentos rotulo="Nível de risco" valor={filtro} onChange={setFiltro} opcoes={[
          { valor: "todos", rotulo: "Todos", contagem: dados.length },
          { valor: "critico", rotulo: "Críticos", contagem: contagem("critico") },
          { valor: "alto", rotulo: "Altos", contagem: contagem("alto") },
          { valor: "medio", rotulo: "Médios", contagem: contagem("medio") },
        ]} />
        {contatados.size > 0 && <span className="text-[0.75rem] text-slate-500">{contatados.size} contatado(s) nesta sessão</span>}
      </div>
      <Cartao>
        {lista.length === 0 ? <Vazio icone={AlertTriangle} titulo="Nenhum aluno neste grupo" /> : (
          <ul className="divide-y divide-slate-100">
            {lista.map((a) => {
              const zap = linkWhatsApp(a.telefone, mensagem(a));
              const feito = contatados.has(a.id);
              return (
                <li key={a.id} className={cx("flex items-center gap-3 px-4 py-2.5", feito && "bg-slate-50/80")}>
                  <span className={cx("h-8 w-1 shrink-0 rounded-full", a.nivel === "critico" ? "bg-red-500" : a.nivel === "alto" ? "bg-amber-400" : "bg-marinho-300")} title={NIVEL[a.nivel][1]} aria-label={`Risco ${NIVEL[a.nivel][1]}`} />
                  <div className="min-w-0 flex-1">
                    <Link to={`/admin/alunos/${a.id}`} className={cx("text-[0.8125rem] font-medium hover:underline", feito ? "text-slate-500" : "text-marinho-900")}>{a.nome}</Link>
                    <p className="truncate text-[0.7188rem] text-slate-500">{a.sinais.join(" · ")} · ativo {relativo(a.ultimaAtividade)}</p>
                  </div>
                  {feito ? <span className="inline-flex items-center gap-1 text-[0.75rem] text-emerald-700"><Check className="size-3.5" aria-hidden /> contatado</span> : zap && (
                    <a href={zap} target="_blank" rel="noopener noreferrer" onClick={() => marcar(a.id)} title={telefone(a.telefone)}
                      className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 text-[0.7812rem] font-medium text-white hover:bg-emerald-700">
                      <MessageCircle className="size-3.5" aria-hidden /> <span className="hidden sm:inline">Chamar</span>
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Cartao>
    </div>
  );
};

export default Risco;
