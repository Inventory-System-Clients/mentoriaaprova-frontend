import { Link } from "react-router-dom";
import { CheckCircle2, Clock, PlayCircle } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { BarraProgresso, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Vazio } from "../../components/ui";

const AulasGravadas = () => {
  const { dados, erro, carregando, recarregar } = useApi("/aluno/aulas-gravadas");
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <>
      <CabecalhoPagina titulo="Aulas gravadas" descricao="Aulões e encontros gravados das suas mentorias." />
      {dados.length === 0 ? (
        <Cartao><Vazio icone={PlayCircle} titulo="Nenhuma aula gravada ainda" descricao="Quando a equipe publicar aulões, eles aparecem aqui." /></Cartao>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {dados.flatMap((r) => r.aulas.map((a) => ({ ...a, recurso: r }))).map((a) => (
            <Link key={a.id} to={`/aluno/aulas/${a.id}`} className="group">
              <Cartao className="h-full p-4 transition-shadow group-hover:shadow-md">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-marinho-900">
                    {a.concluida ? <CheckCircle2 className="size-5 text-emerald-400" aria-label="Concluída" /> : <PlayCircle className="size-5 text-ouro-300" aria-hidden />}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-marinho-900">{a.titulo}</p>
                    {a.recurso.duracao && <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500"><Clock className="size-3" aria-hidden /> {a.recurso.duracao}</p>}
                  </div>
                </div>
                {a.percentual > 0 && <BarraProgresso valor={a.percentual} tom={a.concluida ? "sucesso" : "ouro"} fina className="mt-4" rotulo="Assistido" />}
              </Cartao>
            </Link>
          ))}
        </div>
      )}
    </>
  );
};

export default AulasGravadas;
