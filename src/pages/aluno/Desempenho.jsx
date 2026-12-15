import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ChevronRight, TrendingDown, XCircle } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, FaixaNumeros, Numero, Segmentos, Vazio, cx } from "../../components/ui";
import { data, numero, pct, TIPO_CICLO } from "../../utils/formato";

const META = 80; // referência visual: meta de acertos recomendada

// Barra com marcador da nota de aprovação.
const BarraMeta = ({ valor }) => (
  <div className="relative h-2 w-full rounded-full bg-slate-100">
    <div className={cx("h-full rounded-full", valor >= META ? "bg-emerald-500" : valor >= 60 ? "bg-ouro-400" : "bg-red-400")} style={{ width: `${Math.min(100, valor)}%` }} />
    <div className="absolute -top-0.5 h-3 w-px bg-marinho-900/40" style={{ left: `${META}%` }} aria-hidden />
  </div>
);

const Evolucao = ({ pontos }) => {
  const [foco, setFoco] = useState(null);
  if (!pontos.length) return <p className="px-4 py-6 text-[0.8125rem] text-slate-500">Faça avaliações para acompanhar sua evolução semana a semana.</p>;
  const atual = foco !== null ? pontos[foco] : pontos[pontos.length - 1];
  return (
    <div className="px-4 py-3">
      <p className="mb-2 text-[0.7188rem] text-slate-500">Semana de {atual.semana.slice(8, 10)}/{atual.semana.slice(5, 7)}: <strong className="text-marinho-900">{atual.aproveitamento}%</strong></p>
      <div className="relative flex h-32 items-end gap-1.5" role="img" aria-label={`Aproveitamento semanal: ${pontos.map((p) => `${p.aproveitamento}%`).join(", ")}`} onMouseLeave={() => setFoco(null)}>
        <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-emerald-500/60" style={{ bottom: `${META}%` }}>
          <span className="absolute -top-3.5 right-0 text-[0.625rem] text-emerald-600">{META}%</span>
        </div>
        {pontos.map((p, i) => (
          <div key={p.semana} className="flex h-full max-w-12 flex-1 items-end" onMouseEnter={() => setFoco(i)}>
            <div className={cx("w-full rounded-sm transition-colors", foco === i || (foco === null && i === pontos.length - 1) ? "bg-marinho-800" : "bg-marinho-200")} style={{ height: `${Math.max(3, p.aproveitamento)}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
};

const Desempenho = () => {
  const { dados: d, erro, carregando, recarregar } = useApi("/aluno/desempenho");
  const [ordem, setOrdem] = useState("fracos");
  if (carregando && !d) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const aprovadas = d.historico.filter((h) => h.aprovado).length;
  const disciplinas = [...d.porDisciplina].sort((a, b) => (ordem === "fracos" ? a.aproveitamento - b.aproveitamento : b.respondidas - a.respondidas));
  const fracos = d.pontosFracos.filter((p) => p.aproveitamento < META);
  const acimaMeta = d.porDisciplina.filter((x) => x.aproveitamento >= META).length;
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Desempenho" descricao="Onde você está forte, onde precisa reforçar e como evoluiu nas últimas semanas." />
      <FaixaNumeros>
        <Numero rotulo="Aproveitamento geral" valor={pct(d.geral.aproveitamento)} detalhe={`${numero(d.geral.acertos)} acertos`} tom={d.geral.aproveitamento >= META ? "sucesso" : undefined} />
        <Numero rotulo="Questões respondidas" valor={numero(d.geral.respondidas)} />
        <Numero rotulo="Provas aprovadas" valor={`${aprovadas}/${d.historico.length}`} detalhe="últimas 30" />
        <Numero rotulo={`Disciplinas ≥ ${META}%`} valor={`${acimaMeta}/${d.porDisciplina.length}`} tom="ouro" />
      </FaixaNumeros>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Cartao>
          <CabecalhoCartao titulo="Por disciplina" descricao={`A linha marca ${META}% de acertos, a meta recomendada.`}
            acao={<Segmentos rotulo="Ordenar" valor={ordem} onChange={setOrdem} opcoes={[{ valor: "fracos", rotulo: "Mais fracas" }, { valor: "volume", rotulo: "Mais feitas" }]} />} />
          {disciplinas.length === 0 ? <Vazio titulo="Sem dados ainda" /> : (
            <ul className="space-y-3 px-4 py-3">
              {disciplinas.map((x) => (
                <li key={x.id}>
                  <div className="mb-1 flex items-baseline justify-between gap-2 text-[0.8125rem]">
                    <span className="min-w-0 truncate text-slate-800">{x.nome}</span>
                    <span className="shrink-0 text-[0.7188rem] text-slate-500"><strong className="text-[0.8125rem] font-semibold text-marinho-900">{x.aproveitamento}%</strong> · {numero(x.respondidas)} q.</span>
                  </div>
                  <BarraMeta valor={x.aproveitamento} />
                </li>
              ))}
            </ul>
          )}
        </Cartao>
        <div className="space-y-4">
          <Cartao>
            <CabecalhoCartao titulo="Evolução semanal" descricao="Aproveitamento nas provas, últimas 12 semanas." />
            <Evolucao pontos={d.evolucao} />
          </Cartao>
          <Cartao>
            <CabecalhoCartao titulo="Assuntos para reforçar" icone={TrendingDown} />
            {fracos.length === 0 ? <p className="px-4 py-3 text-[0.8125rem] text-slate-500">Nenhum assunto crítico por enquanto.</p> : (
              <ul className="divide-y divide-slate-100">
                {fracos.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 px-4 py-2">
                    <div className="min-w-0 flex-1"><p className="truncate text-[0.8125rem] text-slate-800">{p.nome}</p><p className="truncate text-[0.7188rem] text-slate-400">{p.disciplina}</p></div>
                    <span className={cx("text-[0.8125rem] font-semibold tabular-nums", p.aproveitamento < 50 ? "text-red-600" : "text-amber-600")}>{p.aproveitamento}%</span>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </div>
      </div>

      <Cartao>
        <CabecalhoCartao titulo="Histórico de provas" descricao="Toque numa prova para rever o gabarito comentado." />
        {d.historico.length === 0 ? <Vazio titulo="Nenhuma avaliação feita" /> : (
          <ul className="divide-y divide-slate-100">
            {d.historico.map((h) => (
              <li key={h.id}>
                <Link to={`/aluno/avaliacoes/${h.id}`} className="group flex items-center gap-3 px-4 py-2 hover:bg-slate-50">
                  {h.aprovado ? <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-label="Aprovada" /> : <XCircle className="size-4 shrink-0 text-red-400" aria-label="Não aprovada" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.8125rem] text-slate-800">{h.disciplina} <span className="text-slate-400">· {h.meta}</span></p>
                    <p className="text-[0.7188rem] text-slate-500">{TIPO_CICLO[h.tipo] || "—"} · {data(h.finalizadoEm)}</p>
                  </div>
                  <span className={cx("text-[0.8125rem] font-semibold tabular-nums", h.aprovado ? "text-emerald-600" : "text-red-600")}>{pct(h.percentual)}</span>
                  <ChevronRight className="size-4 text-slate-300 group-hover:text-slate-500" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Cartao>
    </div>
  );
};

export default Desempenho;
