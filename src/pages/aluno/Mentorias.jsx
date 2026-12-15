import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { AnelProgresso, Botao, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Modal, Vazio, VideoYoutube } from "../../components/ui";
import { CartaoPlano } from "../../components/planos/Planos";
import ModalAssinar from "../../components/planos/ModalAssinar";
import { data, dinheiro } from "../../utils/formato";

const Capa = ({ m, className = "size-16" }) => (
  <div className={`relative shrink-0 overflow-hidden rounded-md bg-marinho-900 ${className}`}>
    {m.imagemUrl ? <img src={m.imagemUrl} alt="" loading="lazy" className="size-full object-cover" /> : <div className="grid size-full place-items-center"><BookOpen className="size-6 text-ouro-300" aria-hidden /></div>}
  </div>
);

// Menor valor entre as formas de pagamento dos planos que liberam a mentoria.
const aPartirDe = (planos) => {
  const valores = planos.flatMap((p) => p.opcoes.map((o) => o.valorCentavos)).filter(Boolean);
  return valores.length ? Math.min(...valores) : null;
};

// Detalhes de uma mentoria à venda: descrição, vídeo de apresentação e os planos.
const ModalMentoria = ({ m, aoFechar, aoEscolher }) => (
  <Modal aberto aoFechar={aoFechar} titulo={m.nome} largura="max-w-3xl">
    <div className="space-y-4">
      <p className="text-[0.8125rem] text-slate-500">{[m.banca && `Banca ${m.banca}`, m.cargo, m.metas ? `${m.metas} metas` : null].filter(Boolean).join(" · ")}</p>
      {m.videoApresentacao && <VideoYoutube id={m.videoApresentacao} titulo={`Apresentação · ${m.nome}`} />}
      {m.descricao && <p className="whitespace-pre-line text-[0.8125rem] leading-relaxed text-slate-600">{m.descricao}</p>}
      <div>
        <h3 className="mb-2 text-[0.8125rem] font-semibold text-marinho-900">Escolha como assinar</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {m.planos.map((p) => <CartaoPlano key={p.id} plano={p} onEscolher={aoEscolher} />)}
        </div>
      </div>
    </div>
  </Modal>
);

const ParaAssinar = ({ temAlguma }) => {
  const { dados } = useApi("/aluno/mentorias-disponiveis");
  const [vendo, setVendo] = useState(null);
  const [escolha, setEscolha] = useState(null);
  if (!dados?.length) return null;
  return (
    <section aria-label="Mentorias para assinar" className="space-y-3">
      <div>
        <h2 className="flex items-center gap-1.5 text-[0.9375rem] font-semibold text-marinho-900"><Sparkles className="size-4 text-ouro-500" aria-hidden />{temAlguma ? "Outras mentorias para assinar" : "Mentorias para assinar"}</h2>
        <p className="text-[0.75rem] text-slate-500">{temAlguma ? "Quer se preparar para mais um concurso? Sua assinatura atual continua como está." : "Escolha a mentoria do seu concurso e comece hoje."}</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {dados.map((m) => {
          const valor = aPartirDe(m.planos);
          return (
            <Cartao key={m.id} className="flex items-center gap-4 p-3.5">
              <Capa m={m} />
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-[0.8438rem] font-semibold text-marinho-900">{m.nome}</h3>
                <p className="truncate text-[0.7188rem] text-slate-500">{[m.banca, m.cargo].filter(Boolean).join(" · ") || "Preparação completa"}</p>
                {valor && <p className="mt-1 text-[0.75rem] text-slate-600">a partir de <strong className="font-semibold text-marinho-900">{dinheiro(valor)}</strong></p>}
              </div>
              <Botao tamanho="sm" variante="destaque" onClick={() => setVendo(m)}>Ver planos</Botao>
            </Cartao>
          );
        })}
      </div>
      {vendo && <ModalMentoria m={vendo} aoFechar={() => setVendo(null)} aoEscolher={(plano, opcao) => { setVendo(null); setEscolha({ plano, opcao }); }} />}
      {escolha && <ModalAssinar escolha={escolha} aoFechar={() => setEscolha(null)} />}
    </section>
  );
};

const Mentorias = () => {
  const { dados, erro, carregando, recarregar } = useApi("/aluno/mentorias");
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <div className="space-y-6">
      <div>
        <CabecalhoPagina titulo="Minhas mentorias" descricao="Cada mentoria é uma trilha de metas preparada para o seu concurso." />
        {dados.length === 0 ? (
          <Cartao><Vazio icone={BookOpen} titulo="Nenhuma mentoria ativa" descricao="Assine uma das mentorias abaixo ou fale com a equipe para liberar sua trilha." /></Cartao>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {dados.map((m) => {
              const fim = m.matricula.dataFim ? Math.ceil((new Date(`${m.matricula.dataFim}T23:59:59`) - Date.now()) / 86400_000) : null;
              return (
                <Link key={m.id} to={`/aluno/mentorias/${m.id}`} className="group">
                  <Cartao className="flex h-full items-center gap-4 p-3.5 transition-colors group-hover:ring-slate-300">
                    <Capa m={m} />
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
      </div>
      <ParaAssinar temAlguma={dados.length > 0} />
    </div>
  );
};

export default Mentorias;
