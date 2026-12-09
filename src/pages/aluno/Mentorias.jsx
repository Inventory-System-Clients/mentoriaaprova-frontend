import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { BarraProgresso, Botao, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Vazio } from "../../components/ui";
import { data } from "../../utils/formato";

const Mentorias = () => {
  const { dados, erro, carregando, recarregar } = useApi("/aluno/mentorias");
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <>
      <CabecalhoPagina titulo="Minhas mentorias" descricao="Cada mentoria é uma trilha de metas preparada para o seu concurso." />
      {dados.length === 0 ? (
        <Cartao><Vazio icone={BookOpen} titulo="Nenhuma mentoria ativa" descricao="Fale com a equipe ou assine um plano para liberar sua trilha." acao={<Link to="/aluno/assinatura"><Botao variante="secundario">Ver planos</Botao></Link>} /></Cartao>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {dados.map((m) => (
            <Link key={m.id} to={`/aluno/mentorias/${m.id}`} className="group">
              <Cartao className="h-full overflow-hidden transition-shadow group-hover:shadow-md">
                <div className="aspect-[16/7] bg-marinho-900">
                  {m.imagemUrl ? (
                    <img src={m.imagemUrl} alt="" loading="lazy" className="size-full object-cover" />
                  ) : (
                    <div className="grid size-full place-items-center"><BookOpen className="size-8 text-ouro-300" aria-hidden /></div>
                  )}
                </div>
                <div className="p-5">
                  <h2 className="font-semibold text-marinho-900">{m.nome}</h2>
                  <p className="mt-0.5 text-xs text-slate-500">{[m.banca, m.cargo].filter(Boolean).join(" · ") || "Preparação completa"}</p>
                  <div className="mt-4 flex items-baseline justify-between text-sm">
                    <span className="text-slate-600">{m.metasConcluidas}/{m.totalMetas} metas</span>
                    <span className="font-bold text-marinho-900">{m.progresso.percentual}%</span>
                  </div>
                  <BarraProgresso valor={m.progresso.percentual} tom="ouro" className="mt-1.5" rotulo={`Progresso em ${m.nome}`} />
                  <p className="mt-3 text-xs text-slate-400">Atualizada em {data(m.updatedAt)}{m.matricula.dataFim ? ` · acesso até ${data(m.matricula.dataFim)}` : ""}</p>
                </div>
              </Cartao>
            </Link>
          ))}
        </div>
      )}
    </>
  );
};

export default Mentorias;
