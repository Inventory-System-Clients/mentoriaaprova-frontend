import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { AnelProgresso, Botao, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Vazio, BotaoLink } from "../../components/ui";
import { data } from "../../utils/formato";

const Mentorias = () => {
  const { dados, erro, carregando, recarregar } = useApi("/aluno/mentorias");
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <>
      <CabecalhoPagina titulo="Minhas mentorias" descricao="Cada mentoria é uma trilha de metas preparada para o seu concurso." />
      {dados.length === 0 ? (
        <Cartao><Vazio icone={BookOpen} titulo="Nenhuma mentoria ativa" descricao="Fale com a equipe ou assine um plano para liberar sua trilha." acao={<BotaoLink to="/aluno/assinatura" variante="secundario">Ver planos</BotaoLink>} /></Cartao>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {dados.map((m) => {
            const fim = m.matricula.dataFim ? Math.ceil((new Date(`${m.matricula.dataFim}T23:59:59`) - Date.now()) / 86400_000) : null;
            return (
              <Link key={m.id} to={`/aluno/mentorias/${m.id}`} className="group">
                <Cartao className="flex h-full items-center gap-4 p-3.5 transition-colors group-hover:ring-slate-300">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-marinho-900">
                    {m.imagemUrl ? <img src={m.imagemUrl} alt="" loading="lazy" className="size-full object-cover" /> : <div className="grid size-full place-items-center"><BookOpen className="size-6 text-ouro-300" aria-hidden /></div>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[0.8438rem] font-semibold text-marinho-900">{m.nome}</h2>
                    <p className="truncate text-[0.7188rem] text-slate-500">{[m.banca, m.cargo].filter(Boolean).join(" · ") || "Preparação completa"}</p>
                    <p className="mt-1.5 text-[0.75rem] text-slate-600">
                      <strong className="font-semibold text-marinho-900">{m.metasConcluidas}</strong> de {m.totalMetas} metas
                      {fim !== null && <span className={fim <= 15 ? "text-amber-700" : "text-slate-400"}> · {fim > 0 ? `acesso até ${data(m.matricula.dataFim)}` : "acesso encerrado"}</span>}
                    </p>
                  </div>
                  <AnelProgresso valor={m.progresso.percentual} tamanho={52} espessura={5}>
                    <span className="text-[0.75rem] font-semibold text-marinho-900">{m.progresso.percentual}%</span>
                  </AnelProgresso>
                  <ArrowRight className="hidden size-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-marinho-700 sm:block" aria-hidden />
                </Cartao>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
};

export default Mentorias;
