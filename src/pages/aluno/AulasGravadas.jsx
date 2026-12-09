import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, PlayCircle, Search } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Segmentos, Vazio, cx } from "../../components/ui";

const AulasGravadas = () => {
  const { dados, erro, carregando, recarregar } = useApi("/aluno/aulas-gravadas");
  const [filtro, setFiltro] = useState("todas");
  const [busca, setBusca] = useState("");
  const aulas = useMemo(() => (dados || []).flatMap((r) => r.aulas.map((a) => ({ ...a, recurso: r }))), [dados]);
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;

  const termo = busca.trim().toLowerCase();
  const visiveis = aulas
    .filter((a) => (filtro === "todas" ? true : filtro === "andamento" ? a.percentual > 0 && !a.concluida : filtro === "novas" ? !a.percentual && !a.concluida : a.concluida))
    .filter((a) => !termo || a.titulo.toLowerCase().includes(termo));
  const emAndamento = aulas.filter((a) => a.percentual > 0 && !a.concluida);

  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Aulas gravadas" descricao={`${aulas.length} aulões e encontros · ${aulas.filter((a) => a.concluida).length} assistidos`} />
      {aulas.length === 0 ? (
        <Cartao><Vazio icone={PlayCircle} titulo="Nenhuma aula gravada ainda" descricao="Quando a equipe publicar aulões, eles aparecem aqui." /></Cartao>
      ) : (
        <>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Segmentos rotulo="Filtrar aulas" valor={filtro} onChange={setFiltro} opcoes={[
              { valor: "todas", rotulo: "Todas", contagem: aulas.length },
              { valor: "andamento", rotulo: "Continuar", contagem: emAndamento.length },
              { valor: "novas", rotulo: "Não vistas" },
              { valor: "vistas", rotulo: "Assistidas" },
            ]} />
            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-slate-400" aria-hidden />
              <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar aula" aria-label="Buscar aula"
                className="h-8 w-full rounded-md border-0 bg-white pl-8 pr-2 text-[0.8125rem] ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-marinho-600" />
            </div>
          </div>
          <Cartao>
            {visiveis.length === 0 ? <Vazio icone={PlayCircle} titulo="Nenhuma aula neste filtro" /> : (
              <ul className="divide-y divide-slate-100">
                {visiveis.map((a) => (
                  <li key={a.id}>
                    <Link to={`/aluno/aulas/${a.id}`} className="group flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50">
                      <span className={cx("grid size-8 shrink-0 place-items-center rounded-md", a.concluida ? "bg-emerald-50" : "bg-marinho-900")}>
                        {a.concluida ? <CheckCircle2 className="size-4 text-emerald-600" aria-label="Assistida" /> : <PlayCircle className="size-4 text-ouro-300" aria-hidden />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[0.8125rem] font-medium text-marinho-900">{a.titulo}</p>
                        <div className="mt-0.5 flex items-center gap-2 text-[0.7188rem] text-slate-500">
                          {a.recurso.duracao && <span className="inline-flex items-center gap-1"><Clock className="size-3" aria-hidden /> {a.recurso.duracao}</span>}
                          {a.percentual > 0 && !a.concluida && (
                            <span className="inline-flex items-center gap-1.5">
                              <span className="h-1 w-16 overflow-hidden rounded-full bg-slate-200"><span className="block h-full bg-ouro-400" style={{ width: `${a.percentual}%` }} /></span>
                              {Math.round(a.percentual)}%
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-[0.75rem] font-medium text-marinho-700 opacity-0 transition-opacity group-hover:opacity-100">{a.percentual > 0 && !a.concluida ? "Continuar" : "Assistir"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </>
      )}
    </div>
  );
};

export default AulasGravadas;
