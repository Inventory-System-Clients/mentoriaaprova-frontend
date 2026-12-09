import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Flame, PlayCircle, Target, TrendingDown, Zap, Bell, CheckCircle2, XCircle } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { AnelProgresso, BarraProgresso, Botao, Cartao, CabecalhoCartao, CarregandoPagina, ErroCarga, Selo, Vazio } from "../../components/ui";
import { saudacao, primeiroNome, pct, relativo, TIPO_CICLO } from "../../utils/formato";

const BotaoContinuar = ({ continuar }) => (
  <Link to={`/aluno/mentorias/${continuar.mentoriaId}?ciclo=${continuar.ciclo.id}`} className="group block">
    <Cartao className="overflow-hidden bg-marinho-900 text-white ring-0 transition-transform group-hover:-translate-y-0.5">
      <div className="flex items-center gap-4 p-5 sm:p-6">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-ouro-300">Seu próximo passo</p>
          <p className="mt-1 truncate text-lg font-bold">{continuar.ciclo.titulo}</p>
          <p className="mt-0.5 text-sm text-marinho-200">
            {continuar.mentoria} · {TIPO_CICLO[continuar.ciclo.tipo]} · {continuar.ciclo.questoesPrevistas} questões
          </p>
        </div>
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ouro-400 text-marinho-950 transition-transform group-hover:translate-x-1">
          <ArrowRight className="size-5" aria-hidden />
        </span>
      </div>
    </Cartao>
  </Link>
);

const FaixaConstancia = ({ g }) => (
  <div className="grid grid-cols-3 gap-2 sm:gap-3">
    <Cartao className="p-3 sm:p-4">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Flame className={g.estudouHoje ? "size-5 text-orange-500" : "size-5 text-slate-300"} aria-hidden />
        <span className="text-xl font-bold text-marinho-900 sm:text-2xl">{g.sequencia}</span>
      </div>
      <p className="mt-1 text-xs text-slate-500">{g.sequencia === 1 ? "dia seguido" : "dias seguidos"}{!g.estudouHoje && g.sequencia > 0 ? " · estude hoje para manter" : ""}</p>
    </Cartao>
    <Cartao className="p-3 sm:p-4">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Target className="size-5 text-ouro-500" aria-hidden />
        <span className="text-xl font-bold text-marinho-900 sm:text-2xl">{Math.min(100, Math.round((g.metaDiaria.xpHoje / g.metaDiaria.xp) * 100))}%</span>
      </div>
      <BarraProgresso valor={(g.metaDiaria.xpHoje / g.metaDiaria.xp) * 100} tom={g.metaDiaria.atingida ? "sucesso" : "ouro"} fina className="mt-2" rotulo="Meta diária" />
      <p className="mt-1 text-xs text-slate-500">meta do dia · {g.metaDiaria.xpHoje}/{g.metaDiaria.xp} XP</p>
    </Cartao>
    <Cartao className="p-3 sm:p-4">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Zap className="size-5 text-marinho-500" aria-hidden />
        <span className="whitespace-nowrap text-xl font-bold text-marinho-900 sm:text-2xl">Nv {g.nivel}</span>
      </div>
      <BarraProgresso valor={(g.xpNoNivel / g.xpProximoNivel) * 100} fina className="mt-2" rotulo="Progresso do nível" />
      <p className="mt-1 text-xs text-slate-500">{g.xp.toLocaleString("pt-BR")} XP no total</p>
    </Cartao>
  </div>
);

const Inicio = () => {
  const { dados: d, erro, carregando, recarregar } = useApi("/aluno/inicio");
  if (carregando && !d) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-marinho-900">{saudacao()}, {primeiroNome(d.usuario.nome)}!</h1>
          <p className="mt-1 text-sm text-slate-500">
            {d.mentorias.length ? `Você concluiu ${d.progressoGeral.aprovados} de ${d.progressoGeral.total} etapas das suas mentorias.` : "Bem-vindo à Mentoria Aprova."}
          </p>
        </div>
        {d.notificacoesNaoLidas > 0 && (
          <Link to="/aluno/perfil#avisos"><Selo tom="ouro"><Bell className="size-3" aria-hidden /> {d.notificacoesNaoLidas} {d.notificacoesNaoLidas === 1 ? "aviso novo" : "avisos novos"}</Selo></Link>
        )}
      </header>

      {d.continuar ? <BotaoContinuar continuar={d.continuar} /> : d.mentorias.length > 0 && (
        <Cartao className="p-5 text-sm text-slate-600">Todas as etapas liberadas foram concluídas. Parabéns! Novas metas aparecem aqui assim que forem liberadas.</Cartao>
      )}

      {d.gamificacao.ativa && <FaixaConstancia g={d.gamificacao} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Cartao>
            <CabecalhoCartao titulo="Minhas mentorias" icone={BookOpen} acao={<Link to="/aluno/mentorias" className="text-sm font-medium text-marinho-700 hover:underline">Ver todas</Link>} />
            {d.mentorias.length === 0 ? (
              <Vazio icone={BookOpen} titulo="Nenhuma mentoria ativa" descricao="Quando sua matrícula for liberada, sua trilha de estudos aparece aqui." acao={<Link to="/aluno/assinatura"><Botao variante="secundario">Ver planos</Botao></Link>} />
            ) : (
              <ul className="divide-y divide-slate-100">
                {d.mentorias.map((m) => (
                  <li key={m.id}>
                    <Link to={`/aluno/mentorias/${m.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50">
                      <AnelProgresso valor={m.progresso.percentual} tamanho={52} espessura={5}><span className="text-xs font-bold text-marinho-900">{m.progresso.percentual}%</span></AnelProgresso>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-marinho-900">{m.nome}</p>
                        <p className="text-xs text-slate-500">{m.metasConcluidas} de {m.totalMetas} metas concluídas · {m.progresso.aprovados}/{m.progresso.total} etapas</p>
                      </div>
                      <ArrowRight className="size-4 text-slate-400" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>

          <Cartao>
            <CabecalhoCartao titulo="Últimas avaliações" descricao="Nota mínima para aprovar a etapa aparece na trilha." />
            {d.ultimasAvaliacoes.length === 0 ? (
              <Vazio titulo="Nenhuma avaliação ainda" descricao="Sua primeira avaliação aparece aqui." />
            ) : (
              <ul className="divide-y divide-slate-100">
                {d.ultimasAvaliacoes.map((a) => (
                  <li key={a.id}>
                    <Link to={`/aluno/avaliacoes/${a.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50">
                      {a.aprovado ? <CheckCircle2 className="size-5 shrink-0 text-emerald-500" aria-label="Aprovado" /> : <XCircle className="size-5 shrink-0 text-red-400" aria-label="Não aprovado" />}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800">{a.titulo || a.disciplina}</p>
                        <p className="text-xs text-slate-500">{a.acertos}/{a.total} acertos · {relativo(a.finalizadoEm)}</p>
                      </div>
                      <span className={a.aprovado ? "text-sm font-bold text-emerald-600" : "text-sm font-bold text-slate-500"}>{pct(a.percentual)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </div>

        <div className="min-w-0 space-y-6">
          {d.ultimaAula && (
            <Cartao>
              <CabecalhoCartao titulo="Continue a aula" icone={PlayCircle} />
              <Link to={`/aluno/aulas/${d.ultimaAula.aulaId}`} className="block px-5 py-4 hover:bg-slate-50">
                <p className="font-medium text-marinho-900">{d.ultimaAula.titulo}</p>
                <p className="text-xs text-slate-500">{d.ultimaAula.recurso}</p>
                <BarraProgresso valor={d.ultimaAula.percentual} tom="ouro" fina className="mt-3" rotulo="Progresso da aula" />
              </Link>
            </Cartao>
          )}

          <Cartao className="p-5">
            <p className="text-sm font-medium text-slate-500">Aproveitamento (30 dias)</p>
            <p className="mt-2 text-3xl font-bold text-marinho-900">{pct(d.desempenho.aproveitamento)}</p>
            <p className="mt-1 text-xs text-slate-500">{d.desempenho.acertos} acertos em {d.desempenho.respondidas} questões</p>
            <Link to="/aluno/desempenho" className="mt-3 inline-block text-sm font-medium text-marinho-700 hover:underline">Ver desempenho completo</Link>
          </Cartao>

          <Cartao>
            <CabecalhoCartao titulo="O que revisar" icone={TrendingDown} descricao="Conteúdos com mais erros nas suas provas." />
            {d.pontosFracos.length === 0 ? (
              <p className="px-5 py-4 text-sm text-slate-500">Responda mais questões para recebermos recomendações personalizadas.</p>
            ) : (
              <ul className="space-y-3 px-5 py-4">
                {d.pontosFracos.map((p) => (
                  <li key={p.id}>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="truncate font-medium text-slate-800">{p.nome}</span>
                      <span className="shrink-0 text-xs text-slate-500">{p.aproveitamento}%</span>
                    </div>
                    <BarraProgresso valor={p.aproveitamento} tom={p.aproveitamento < 50 ? "perigo" : "ouro"} fina rotulo={`Aproveitamento em ${p.nome}`} />
                    <p className="mt-0.5 text-xs text-slate-400">{p.disciplina}</p>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </div>
      </div>
    </div>
  );
};

export default Inicio;
