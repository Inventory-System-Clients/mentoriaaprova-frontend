import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, Circle, Flame, PlayCircle, RotateCcw, Target, XCircle } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { BarraProgresso, Botao, Cartao, CabecalhoCartao, ErroCarga, Esqueleto, Vazio, cx, BotaoLink } from "../../components/ui";
import { MapaCalor } from "../../components/ui/graficos";
import MascoteCartao from "../../components/mascote/MascoteCartao";
import { saudacao, primeiroNome, pct, relativo, TIPO_CICLO } from "../../utils/formato";

// Monta o "Plano de hoje" a partir do estado real do aluno: no máximo quatro
// passos concretos, cada um com um único botão.
const montarPlano = (d) => {
  const g = d.gamificacao;
  const plano = [];
  if (d.continuar) {
    const c = d.continuar.ciclo;
    plano.push({
      id: "etapa", icone: Target, feito: false,
      titulo: c.avaliacaoAbertaId ? "Termine a avaliação que você começou" : c.conteudo?.nome ? `Faça a etapa de ${c.conteudo.nome}` : "Faça a próxima etapa",
      detalhe: `${d.continuar.metaTitulo} · ${TIPO_CICLO[c.tipo]} · ${c.questoesPrevistas} questões`,
      para: `/aluno/mentorias/${d.continuar.mentoriaId}?ciclo=${c.id}`, acao: c.avaliacaoAbertaId ? "Continuar" : "Começar",
    });
  }
  if (d.ultimaAula && d.ultimaAula.percentual < 90) {
    plano.push({ id: "aula", icone: PlayCircle, feito: false, titulo: `Termine a aula "${d.ultimaAula.titulo}"`, detalhe: `${d.ultimaAula.percentual}% assistido · ${d.ultimaAula.recurso}`, para: `/aluno/aulas/${d.ultimaAula.aulaId}`, acao: "Assistir" });
  }
  const fraco = d.pontosFracos[0];
  if (fraco) {
    plano.push({ id: "revisar", icone: RotateCcw, feito: false, titulo: `Revise ${fraco.nome}`, detalhe: `${fraco.aproveitamento}% de acertos em ${fraco.respondidas} questões · ${fraco.disciplina}`, para: "/aluno/desempenho", acao: "Ver" });
  }
  if (g.ativa) {
    plano.push({ id: "meta", icone: Flame, feito: g.metaDiaria.atingida, titulo: g.metaDiaria.atingida ? "Meta do dia batida" : `Some ${g.metaDiaria.xp - g.metaDiaria.xpHoje} XP para bater a meta do dia`, detalhe: `${g.metaDiaria.xpHoje}/${g.metaDiaria.xp} XP · cada questão certa vale XP`, progresso: (g.metaDiaria.xpHoje / g.metaDiaria.xp) * 100 });
  }
  return plano;
};

const PassoPlano = ({ p, ordem }) => (
  <li className="flex items-center gap-3 px-4 py-3">
    {p.feito ? <CheckCircle2 className="size-[1.125rem] shrink-0 text-emerald-500" aria-label="Feito" /> : <span className="grid size-[1.125rem] shrink-0 place-items-center rounded-full border border-slate-300 text-[0.625rem] font-semibold text-slate-500">{ordem}</span>}
    <div className="min-w-0 flex-1">
      <p className={cx("truncate text-[0.8438rem] font-medium", p.feito ? "text-slate-400 line-through" : "text-slate-800")}>{p.titulo}</p>
      <p className="truncate text-[0.75rem] text-slate-500">{p.detalhe}</p>
      {p.progresso !== undefined && !p.feito && <BarraProgresso valor={p.progresso} tom="ouro" fina className="mt-1.5 max-w-56" rotulo="Meta do dia" />}
    </div>
    {p.para && <BotaoLink to={p.para} tamanho="sm" variante={ordem === 1 ? "primario" : "secundario"}>{p.acao}</BotaoLink>}
  </li>
);

const Inicio = () => {
  const { dados: d, erro, carregando, recarregar } = useApi("/aluno/inicio");
  if (carregando) return <div className="space-y-4"><Esqueleto className="h-7 w-56" /><div className="grid gap-4 lg:grid-cols-3"><Esqueleto className="h-52 lg:col-span-2" /><Esqueleto className="h-52" /></div></div>;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;

  const g = d.gamificacao;
  const plano = montarPlano(d);
  const feitos = plano.filter((p) => p.feito).length;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-marinho-900">{saudacao()}, {primeiroNome(d.usuario.nome)}</h1>
        <p className="text-[0.8125rem] text-slate-500">
          {d.mentorias.length ? <>{d.progressoGeral.aprovados} de {d.progressoGeral.total} etapas concluídas · aproveitamento de {pct(d.desempenho.aproveitamento)} nos últimos 30 dias</> : "Sua trilha aparece aqui quando a matrícula for liberada."}
        </p>
      </header>

      <MascoteCartao />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Cartao className="lg:col-span-2">
          <CabecalhoCartao titulo="Plano de hoje" descricao={plano.length ? `${feitos} de ${plano.length} feitos` : undefined} />
          {plano.length ? <ol className="divide-y divide-slate-100">{plano.map((p, i) => <PassoPlano key={p.id} p={p} ordem={i + 1} />)}</ol> : (
            <Vazio icone={BookOpen} titulo="Nada pendente" descricao="Você está em dia com as etapas liberadas." />
          )}
        </Cartao>

        {g.ativa && (
          <Cartao className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="flex items-baseline gap-1.5"><span className="text-[1.75rem] font-semibold leading-none text-marinho-900">{g.sequencia}</span><span className="text-[0.8125rem] text-slate-500">{g.sequencia === 1 ? "dia seguido" : "dias seguidos"}</span></p>
                <p className="mt-1 text-[0.75rem] text-slate-500">{g.estudouHoje ? "Hoje já conta." : g.sequencia ? "Estude hoje para não perder a sequência." : "Comece uma sequência hoje."}</p>
              </div>
              <Flame className={cx("size-6", g.estudouHoje ? "text-orange-500" : "text-slate-300")} aria-hidden />
            </div>
            <div className="mt-4 overflow-x-auto"><MapaCalor calendario={g.calendario} /></div>
            <p className="mt-2 text-[0.7188rem] text-slate-500">{g.diasEstudados84} {g.diasEstudados84 === 1 ? "dia" : "dias"} de estudo nas últimas 12 semanas</p>
            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="flex justify-between text-[0.75rem]"><span className="font-medium text-marinho-900">Nível {g.nivel}</span><span className="text-slate-500">{g.xpNoNivel}/{g.xpProximoNivel} XP</span></div>
              <BarraProgresso valor={(g.xpNoNivel / g.xpProximoNivel) * 100} fina className="mt-1" rotulo="Progresso do nível" />
            </div>
          </Cartao>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Cartao>
          <CabecalhoCartao titulo="Mentorias" acao={<Link to="/aluno/mentorias" className="text-[0.75rem] font-medium text-marinho-700 hover:underline">ver todas</Link>} />
          {d.mentorias.length === 0 ? <Vazio icone={BookOpen} titulo="Nenhuma mentoria ativa" acao={<BotaoLink to="/aluno/assinatura" variante="secundario" tamanho="sm">Ver planos</BotaoLink>} /> : (
            <ul className="divide-y divide-slate-100">
              {d.mentorias.map((m) => (
                <li key={m.id}>
                  <Link to={`/aluno/mentorias/${m.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.8438rem] font-medium text-slate-800">{m.nome}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <BarraProgresso valor={m.progresso.percentual} tom="ouro" fina className="max-w-48 flex-1" rotulo={`Progresso em ${m.nome}`} />
                        <span className="text-[0.7188rem] text-slate-500">{m.progresso.percentual}% · {m.metasConcluidas}/{m.totalMetas} metas</span>
                      </div>
                    </div>
                    <ArrowRight className="size-4 text-slate-300" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Cartao>

        <Cartao>
          <CabecalhoCartao titulo="Últimas avaliações" acao={<Link to="/aluno/desempenho" className="text-[0.75rem] font-medium text-marinho-700 hover:underline">desempenho</Link>} />
          {d.ultimasAvaliacoes.length === 0 ? <Vazio titulo="Nenhuma avaliação ainda" /> : (
            <ul className="divide-y divide-slate-100">
              {d.ultimasAvaliacoes.map((a) => (
                <li key={a.id}>
                  <Link to={`/aluno/avaliacoes/${a.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50">
                    {a.aprovado ? <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-label="Aprovada" /> : a.percentual > 0 ? <XCircle className="size-4 shrink-0 text-red-400" aria-label="Não aprovada" /> : <Circle className="size-4 shrink-0 text-slate-300" aria-hidden />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.8125rem] text-slate-800">{a.disciplina} · {a.titulo?.split(" - ").slice(-1)[0]}</p>
                      <p className="text-[0.7188rem] text-slate-500">{a.acertos}/{a.total} acertos · {relativo(a.finalizadoEm)}</p>
                    </div>
                    <span className={cx("text-[0.8125rem] font-semibold", a.aprovado ? "text-emerald-600" : "text-slate-500")}>{pct(a.percentual)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Cartao>
      </div>
    </div>
  );
};

export default Inicio;
