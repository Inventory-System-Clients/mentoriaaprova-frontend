import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, MessageCircle } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Selo, Vazio, cx } from "../../components/ui";
import { relativo, telefone } from "../../utils/formato";

const NIVEL = { critico: ["perigo", "Crítico"], alto: ["alerta", "Alto"], medio: ["info", "Médio"] };

const Risco = () => {
  const { dados, erro, carregando, recarregar } = useApi("/admin/risco");
  const [filtro, setFiltro] = useState("todos");
  const lista = useMemo(() => (dados || []).filter((a) => filtro === "todos" || a.nivel === filtro), [dados, filtro]);
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const contagem = (n) => dados.filter((a) => a.nivel === n).length;
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Alunos em risco" descricao="Inatividade, reprovações seguidas e baixo aproveitamento. Priorize o contato pelos críticos." />
      <div className="flex flex-wrap gap-2" role="tablist">
        {[["todos", `Todos (${dados.length})`], ["critico", `Críticos (${contagem("critico")})`], ["alto", `Altos (${contagem("alto")})`], ["medio", `Médios (${contagem("medio")})`]].map(([v, r]) => (
          <button key={v} type="button" role="tab" aria-selected={filtro === v} onClick={() => setFiltro(v)} className={cx("rounded-full px-3 py-1.5 text-sm font-medium", filtro === v ? "bg-marinho-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50")}>{r}</button>
        ))}
      </div>
      <Cartao>
        {lista.length === 0 ? <Vazio icone={AlertTriangle} titulo="Nenhum aluno neste grupo" /> : (
          <ul className="divide-y divide-slate-100">
            {lista.map((a) => {
              const fone = String(a.telefone || "").replace(/\D/g, "");
              return (
                <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                  <Selo tom={NIVEL[a.nivel][0]}>{NIVEL[a.nivel][1]}</Selo>
                  <div className="min-w-0 flex-1">
                    <Link to={`/admin/alunos/${a.id}`} className="font-medium text-marinho-900 hover:underline">{a.nome}</Link>
                    <p className="text-xs text-slate-500">{a.sinais.join(" · ")} · última atividade {relativo(a.ultimaAtividade)}</p>
                  </div>
                  {fone && (
                    <a href={`https://wa.me/${fone.length <= 11 ? `55${fone}` : fone}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100">
                      <MessageCircle className="size-4" aria-hidden /> {telefone(fone)}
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
