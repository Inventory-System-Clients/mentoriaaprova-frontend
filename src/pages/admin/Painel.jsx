import { Link } from "react-router-dom";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { Cartao, CabecalhoCartao, ErroCarga, Esqueleto, Selo, cx } from "../../components/ui";
import { BarrasDiarias, Sparkline } from "../../components/ui/graficos";
import { dinheiro, numero, pct, relativo } from "../../utils/formato";

const NIVEL = { critico: ["perigo", "Crítico"], alto: ["alerta", "Alto"], medio: ["info", "Médio"] };
const CORES_INATIVIDADE = { atencao: "bg-ouro-200", risco: "bg-ouro-400", evasao: "bg-orange-500", critico: "bg-red-500" };

const Kpi = ({ rotulo, valor, detalhe, serie, para, tom }) => {
  const corpo = (
    <>
      <p className="text-[0.6875rem] font-medium uppercase tracking-wide text-slate-500">{rotulo}</p>
      <div className="mt-1 flex items-end justify-between gap-2">
        <p className={cx("text-[1.375rem] font-semibold leading-none tracking-tight", tom === "perigo" ? "text-red-600" : "text-marinho-900")}>{valor}</p>
        {serie && <Sparkline valores={serie} cor={tom === "perigo" ? "#dc2626" : "#d6a640"} />}
      </div>
      {detalhe && <p className="mt-1.5 truncate text-[0.7188rem] text-slate-500">{detalhe}</p>}
    </>
  );
  return para ? <Link to={para} className="block px-4 py-3 transition-colors hover:bg-slate-50">{corpo}</Link> : <div className="px-4 py-3">{corpo}</div>;
};

const EsqueletoPainel = () => (
  <div className="space-y-4" aria-busy="true">
    <Esqueleto className="h-6 w-40" />
    <Esqueleto className="h-24" />
    <div className="grid gap-4 lg:grid-cols-3"><Esqueleto className="h-56 lg:col-span-2" /><Esqueleto className="h-56" /></div>
  </div>
);

const Painel = () => {
  const { dados: d, erro, carregando, recarregar } = useApi("/admin/dashboard", { frescorMs: 30_000 });
  const { dados: risco } = useApi("/admin/risco", { frescorMs: 60_000 });
  if (carregando) return <EsqueletoPainel />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;

  const serie = d.serie || [];
  const totalInativos = d.evasao.reduce((s, e) => s + e.alunos, 0) || 1;
  const criticos = d.evasao.find((e) => e.nivel === "critico")?.alunos ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight text-marinho-900">Painel</h1>
        <span className="text-[0.7188rem] text-slate-400">atualizado {relativo(d.geradoEm)}</span>
      </div>

      <Cartao className="grid grid-cols-2 divide-slate-100 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x [&>*]:border-slate-100 max-lg:[&>*]:border-b">
        <Kpi rotulo="Estudando (7 dias)" valor={numero(d.alunos.ativos7d)} detalhe={`${d.alunos.ativos30d} em 30 dias · ${d.alunos.comMatricula} matriculados`} serie={serie.map((x) => x.alunos)} para="/admin/alunos" />
        <Kpi rotulo="Provas (30 dias)" valor={numero(d.estudos.finalizadas_30d)} detalhe={`${d.estudos.avaliacoes_hoje} hoje · ${numero(d.estudos.avaliacoes_abertas)} em aberto`} serie={serie.map((x) => x.provas)} />
        <Kpi rotulo="Aprovação" valor={pct(d.estudos.taxaAprovacao30d)} detalhe={`${d.estudos.aprovacoes_30d} etapas aprovadas em 30 dias`} serie={serie.map((x) => (x.provas ? (x.aprovadas / x.provas) * 100 : 0))} />
        <Kpi rotulo="Novos alunos" valor={numero(d.alunos.novos30d)} detalhe="nos últimos 30 dias" />
        <Kpi rotulo="Sumidos há +30 dias" valor={numero(criticos)} detalhe="com matrícula ativa" tom={criticos ? "perigo" : undefined} para="/admin/risco" />
      </Cartao>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Cartao className="lg:col-span-2">
          <CabecalhoCartao titulo="Atividade" descricao="Provas entregues por dia · verde = aprovadas" />
          <div className="px-4 pb-3 pt-2">
            <BarrasDiarias rotulo="Últimos 30 dias" serie={serie.map((x) => ({ dia: x.dia, total: x.provas, destaque: x.aprovadas, extra: x.alunos }))} />
          </div>
          <div className="border-t border-slate-100 px-4 py-3">
            <div className="mb-1.5 flex items-center justify-between text-[0.7188rem] text-slate-500">
              <span>Dias sem estudar (alunos matriculados)</span>
              <Link to="/admin/risco" className="font-medium text-marinho-700 hover:underline">ver alunos</Link>
            </div>
            <div className="flex h-2 overflow-hidden rounded-full bg-slate-100">
              {d.evasao.map((e) => <div key={e.nivel} className={CORES_INATIVIDADE[e.nivel]} style={{ width: `${(e.alunos / totalInativos) * 100}%` }} title={`${e.rotulo}: ${e.alunos}`} />)}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.7188rem] text-slate-600">
              {d.evasao.map((e) => <span key={e.nivel} className="inline-flex items-center gap-1.5"><span className={cx("size-2 rounded-sm", CORES_INATIVIDADE[e.nivel])} />{e.rotulo}: <strong className="text-marinho-900">{e.alunos}</strong></span>)}
            </div>
          </div>
        </Cartao>

        <Cartao className="flex flex-col">
          <CabecalhoCartao titulo="Precisam de atenção" acao={<Link to="/admin/risco" className="text-[0.75rem] font-medium text-marinho-700 hover:underline">todos ({risco?.length ?? "…"})</Link>} />
          <ul className="flex-1 divide-y divide-slate-100">
            {(risco || []).slice(0, 7).map((a) => {
              const fone = String(a.telefone || "").replace(/\D/g, "");
              return (
                <li key={a.id} className="flex items-center gap-2 px-4 py-2">
                  <div className="min-w-0 flex-1">
                    <Link to={`/admin/alunos/${a.id}`} className="block truncate text-[0.8125rem] font-medium text-slate-800 hover:text-marinho-700">{a.nome}</Link>
                    <p className="truncate text-[0.7188rem] text-slate-500">{a.sinais[0]}</p>
                  </div>
                  <Selo tom={NIVEL[a.nivel][0]}>{NIVEL[a.nivel][1]}</Selo>
                  {fone && <a href={`https://wa.me/${fone.length <= 11 ? `55${fone}` : fone}`} target="_blank" rel="noopener noreferrer" className="rounded p-1 text-emerald-600 hover:bg-emerald-50" aria-label={`WhatsApp de ${a.nome}`}><MessageCircle className="size-4" /></a>}
                </li>
              );
            })}
            {!risco && <li className="space-y-2 p-4"><Esqueleto className="h-8" /><Esqueleto className="h-8" /><Esqueleto className="h-8" /></li>}
          </ul>
        </Cartao>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Cartao>
          <CabecalhoCartao titulo="Mentorias" descricao="ativos em 30 dias / matriculados" acao={<Link to="/admin/mentorias" aria-label="Abrir mentorias"><ArrowUpRight className="size-4 text-slate-400" /></Link>} />
          <ul className="divide-y divide-slate-100">
            {d.mentorias.map((m) => (
              <li key={m.id} className="flex items-center gap-3 px-4 py-2 text-[0.8125rem]">
                <span className="min-w-0 flex-1 truncate text-slate-700">{m.nome}</span>
                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-marinho-700" style={{ width: `${(m.ativos_30d / Math.max(1, m.alunos)) * 100}%` }} /></div>
                <span className="w-14 text-right text-slate-500"><strong className="text-marinho-900">{m.ativos_30d}</strong>/{m.alunos}</span>
              </li>
            ))}
          </ul>
        </Cartao>

        <Cartao>
          <CabecalhoCartao titulo="Mais dedicados" descricao="questões respondidas em 30 dias" />
          <ol className="divide-y divide-slate-100">
            {d.engajados.map((e, i) => (
              <li key={e.id}>
                <Link to={`/admin/alunos/${e.id}`} className="flex items-center gap-3 px-4 py-2 text-[0.8125rem] hover:bg-slate-50">
                  <span className="w-4 text-[0.6875rem] text-slate-400">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-slate-700">{e.nome}</span>
                  <span className="text-slate-500">{numero(e.respostas)}</span>
                  <span className={cx("w-9 text-right font-medium", e.aproveitamento >= 80 ? "text-emerald-600" : e.aproveitamento >= 60 ? "text-ouro-600" : "text-red-600")}>{e.aproveitamento}%</span>
                </Link>
              </li>
            ))}
          </ol>
        </Cartao>

        <Cartao>
          <CabecalhoCartao titulo="Conteúdos com mais erro" descricao="ponderado pelo volume de respostas" />
          <ul className="divide-y divide-slate-100">
            {d.gargalos.map((g) => (
              <li key={g.id} className="flex items-center gap-3 px-4 py-2 text-[0.8125rem]">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-slate-700">{g.nome}</p>
                  <p className="truncate text-[0.6875rem] text-slate-400">{g.disciplina} · {numero(g.respostas)} respostas · {g.alunos} alunos</p>
                </div>
                <span className="font-medium text-red-600">{String(g.taxaErro).replace(".", ",")}%</span>
              </li>
            ))}
          </ul>
        </Cartao>
      </div>

      {d.financeiro.configurado ? (
        <Cartao className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x [&>*]:border-slate-100">
          <Kpi rotulo="MRR" valor={dinheiro(d.financeiro.mrr_centavos)} detalhe={`${d.financeiro.assinaturas_ativas} assinaturas ativas`} para="/admin/financeiro" />
          <Kpi rotulo="Receita do mês" valor={dinheiro(d.financeiro.receitaMesCentavos)} detalhe={`${d.financeiro.pagamentosPendentes} pagamentos pendentes`} />
          <Kpi rotulo="Inadimplentes" valor={numero(d.financeiro.inadimplentes)} detalhe={`${d.financeiro.pendentes} aguardando 1º pagamento`} tom={d.financeiro.inadimplentes ? "perigo" : undefined} />
          <Kpi rotulo="Cancelamentos" valor={numero(d.financeiro.canceladas_30d)} detalhe="nos últimos 30 dias" />
        </Cartao>
      ) : (
        <p className="text-[0.75rem] text-slate-500">Financeiro desativado — <Link to="/admin/financeiro" className="font-medium text-marinho-700 hover:underline">cadastre planos e o Mercado Pago</Link> para ver MRR, receita e inadimplência aqui.</p>
      )}
    </div>
  );
};

export default Painel;
