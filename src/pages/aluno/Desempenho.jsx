import { Link } from "react-router-dom";
import { BarChart3, CheckCircle2, TrendingDown, XCircle } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { BarraProgresso, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Indicador, Selo, Vazio } from "../../components/ui";
import { data, numero, pct, TIPO_CICLO } from "../../utils/formato";

// Evolução semanal em barras simples (sem biblioteca de gráficos: leve no celular).
const Evolucao = ({ pontos }) => {
  if (!pontos.length) return <p className="px-5 py-6 text-sm text-slate-500">Faça avaliações para acompanhar sua evolução semana a semana.</p>;
  return (
    <div className="px-5 py-4">
      <div className="flex h-40 items-end gap-2" role="img" aria-label={`Aproveitamento semanal: ${pontos.map((p) => `${p.aproveitamento}%`).join(", ")}`}>
        {pontos.map((p) => (
          <div key={p.semana} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[10px] font-semibold text-slate-500">{p.aproveitamento}%</span>
            <div className="w-full max-w-10 rounded-t-md bg-marinho-800" style={{ height: `${Math.max(4, p.aproveitamento)}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-2">
        {pontos.map((p) => <span key={p.semana} className="flex-1 text-center text-[10px] text-slate-400">{p.semana.slice(8, 10)}/{p.semana.slice(5, 7)}</span>)}
      </div>
    </div>
  );
};

const Desempenho = () => {
  const { dados: d, erro, carregando, recarregar } = useApi("/aluno/desempenho");
  if (carregando && !d) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const aprovadas = d.historico.filter((h) => h.aprovado).length;
  return (
    <div className="space-y-6">
      <CabecalhoPagina titulo="Desempenho" descricao="Seu aproveitamento por disciplina, a evolução nas últimas semanas e os assuntos que pedem revisão." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Indicador rotulo="Aproveitamento geral" valor={pct(d.geral.aproveitamento)} detalhe={`${numero(d.geral.acertos)} acertos`} icone={BarChart3} tom="ouro" />
        <Indicador rotulo="Questões respondidas" valor={numero(d.geral.respondidas)} />
        <Indicador rotulo="Avaliações aprovadas" valor={`${aprovadas}/${d.historico.length}`} detalhe="nas últimas 30 avaliações" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Cartao>
          <CabecalhoCartao titulo="Por disciplina" />
          {d.porDisciplina.length === 0 ? <Vazio titulo="Sem dados ainda" /> : (
            <ul className="space-y-4 px-5 py-4">
              {d.porDisciplina.map((x) => (
                <li key={x.id}>
                  <div className="mb-1 flex justify-between text-sm"><span className="font-medium text-slate-800">{x.nome}</span><span className="text-slate-500">{x.aproveitamento}% · {numero(x.respondidas)} questões</span></div>
                  <BarraProgresso valor={x.aproveitamento} tom={x.aproveitamento >= 80 ? "sucesso" : x.aproveitamento >= 60 ? "ouro" : "perigo"} rotulo={`Aproveitamento em ${x.nome}`} />
                </li>
              ))}
            </ul>
          )}
        </Cartao>
        <div className="space-y-6">
          <Cartao>
            <CabecalhoCartao titulo="Evolução semanal" descricao="Aproveitamento nas avaliações das últimas 12 semanas." />
            <Evolucao pontos={d.evolucao} />
          </Cartao>
          <Cartao>
            <CabecalhoCartao titulo="Assuntos para reforçar" icone={TrendingDown} />
            {d.pontosFracos.length === 0 ? <p className="px-5 py-4 text-sm text-slate-500">Nenhum assunto crítico por enquanto.</p> : (
              <ul className="divide-y divide-slate-100">
                {d.pontosFracos.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm">
                    <div className="min-w-0"><p className="truncate font-medium text-slate-800">{p.nome}</p><p className="text-xs text-slate-400">{p.disciplina}</p></div>
                    <Selo tom={p.aproveitamento < 50 ? "perigo" : "alerta"}>{p.aproveitamento}%</Selo>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </div>
      </div>
      <Cartao>
        <CabecalhoCartao titulo="Histórico de avaliações" />
        {d.historico.length === 0 ? <Vazio titulo="Nenhuma avaliação feita" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
                <tr><th className="px-5 py-2 font-semibold">Etapa</th><th className="px-3 py-2 font-semibold">Tipo</th><th className="px-3 py-2 font-semibold">Data</th><th className="px-3 py-2 text-right font-semibold">Nota</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {d.historico.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50">
                    <td className="px-5 py-2.5">
                      <Link to={`/aluno/avaliacoes/${h.id}`} className="flex items-center gap-2 font-medium text-slate-800 hover:text-marinho-700">
                        {h.aprovado ? <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-label="Aprovada" /> : <XCircle className="size-4 shrink-0 text-red-400" aria-label="Não aprovada" />}
                        <span className="truncate">{h.disciplina} · {h.meta}</span>
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">{TIPO_CICLO[h.tipo] || "—"}</td>
                    <td className="px-3 py-2.5 text-slate-500">{data(h.finalizadoEm)}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">{pct(h.percentual)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Cartao>
    </div>
  );
};

export default Desempenho;
