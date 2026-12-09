import { Link } from "react-router-dom";
import { Activity, AlertTriangle, BookOpen, DollarSign, GraduationCap, TrendingUp, UserPlus, Users } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { BarraProgresso, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Indicador, Vazio } from "../../components/ui";
import { dinheiro, numero, pct } from "../../utils/formato";

const Painel = () => {
  const { dados: d, erro, carregando, recarregar } = useApi("/admin/dashboard");
  if (carregando && !d) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const maxEvasao = Math.max(1, ...d.evasao.map((e) => e.alunos));
  return (
    <div className="space-y-6">
      <CabecalhoPagina titulo="Painel" descricao="Indicadores calculados em tempo real a partir da base de alunos, avaliações e pagamentos." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Indicador rotulo="Alunos com matrícula" valor={numero(d.alunos.comMatricula)} detalhe={`${numero(d.alunos.total)} cadastrados`} icone={Users} />
        <Indicador rotulo="Ativos (7 dias)" valor={numero(d.alunos.ativos7d)} detalhe={`${numero(d.alunos.ativos30d)} nos últimos 30 dias`} icone={Activity} tom="ouro" />
        <Indicador rotulo="Novos (30 dias)" valor={numero(d.alunos.novos30d)} icone={UserPlus} />
        <Indicador rotulo="Aprovação nas provas (30d)" valor={pct(d.estudos.taxaAprovacao30d)} detalhe={`${d.estudos.aprovacoes_30d} de ${d.estudos.finalizadas_30d} avaliações · ${d.estudos.avaliacoes_hoje} hoje`} icone={TrendingUp} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {d.financeiro.configurado ? (
          <>
            <Indicador rotulo="MRR" valor={dinheiro(d.financeiro.mrr_centavos)} detalhe={`${d.financeiro.assinaturas_ativas} assinaturas ativas`} icone={DollarSign} tom="ouro" />
            <Indicador rotulo="Receita do mês" valor={dinheiro(d.financeiro.receitaMesCentavos)} detalhe={`${d.financeiro.pagamentosPendentes} pagamentos pendentes`} />
            <Indicador rotulo="Inadimplentes" valor={numero(d.financeiro.inadimplentes)} detalhe={`${d.financeiro.pendentes} aguardando 1º pagamento`} tom="perigo" icone={AlertTriangle} />
            <Indicador rotulo="Cancelamentos (30d)" valor={numero(d.financeiro.canceladas_30d)} />
          </>
        ) : (
          <Cartao className="flex flex-wrap items-center justify-between gap-3 p-4 sm:col-span-2 xl:col-span-4">
            <p className="text-sm text-slate-600"><strong className="text-marinho-900">Financeiro ainda não ativado.</strong> Cadastre os planos e as credenciais do Mercado Pago para ver MRR, receita e inadimplência aqui.</p>
            <Link to="/admin/financeiro" className="text-sm font-semibold text-marinho-700 hover:underline">Configurar financeiro</Link>
          </Cartao>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Cartao>
          <CabecalhoCartao titulo="Inatividade" descricao="Alunos com matrícula, por dias sem estudar." icone={AlertTriangle} acao={<Link to="/admin/risco" className="text-sm font-medium text-marinho-700 hover:underline">Ver alunos</Link>} />
          <ul className="space-y-3 px-5 py-4">
            {d.evasao.map((e) => (
              <li key={e.nivel}>
                <div className="mb-1 flex justify-between text-sm"><span className="text-slate-700">{e.rotulo}</span><span className="font-semibold text-marinho-900">{e.alunos}</span></div>
                <BarraProgresso valor={(e.alunos / maxEvasao) * 100} tom={e.nivel === "critico" || e.nivel === "evasao" ? "perigo" : "ouro"} fina rotulo={e.rotulo} />
              </li>
            ))}
          </ul>
        </Cartao>

        <Cartao>
          <CabecalhoCartao titulo="Mentorias mais ativas" icone={GraduationCap} />
          <ul className="divide-y divide-slate-100">
            {d.mentorias.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm">
                <span className="truncate text-slate-800">{m.nome}</span>
                <span className="shrink-0 text-slate-500"><strong className="text-marinho-900">{m.ativos_30d}</strong>/{m.alunos} ativos</span>
              </li>
            ))}
          </ul>
        </Cartao>

        <Cartao>
          <CabecalhoCartao titulo="Mais engajados (30 dias)" icone={TrendingUp} />
          {d.engajados.length === 0 ? <Vazio titulo="Sem atividade no período" /> : (
            <ul className="divide-y divide-slate-100">
              {d.engajados.map((e) => (
                <li key={e.id}>
                  <Link to={`/admin/alunos/${e.id}`} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm hover:bg-slate-50">
                    <span className="truncate text-slate-800">{e.nome}</span>
                    <span className="shrink-0 text-slate-500">{numero(e.respostas)} questões · {e.aproveitamento}%</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Cartao>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Cartao>
          <CabecalhoCartao titulo="Gargalos de conteúdo" descricao="Maior taxa de erro, ponderada pelo volume de respostas." icone={BookOpen} />
          <ul className="divide-y divide-slate-100">
            {d.gargalos.map((g) => (
              <li key={g.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm">
                <div className="min-w-0"><p className="truncate font-medium text-slate-800">{g.nome}</p><p className="text-xs text-slate-400">{g.disciplina} · {numero(g.respostas)} respostas · {g.alunos} alunos</p></div>
                <span className="shrink-0 font-semibold text-red-600">{String(g.taxaErro).replace(".", ",")}% erro</span>
              </li>
            ))}
          </ul>
        </Cartao>
        <Cartao className="p-5">
          <p className="text-sm font-medium text-slate-500">Taxa de conclusão das trilhas</p>
          <p className="mt-2 text-3xl font-bold text-marinho-900">{pct(d.estudos.taxaConclusao)}</p>
          <p className="mt-1 text-xs text-slate-500">Etapas aprovadas ÷ etapas previstas nas matrículas ativas.</p>
          <p className="mt-6 text-sm font-medium text-slate-500">Avaliações em aberto</p>
          <p className="mt-2 text-3xl font-bold text-marinho-900">{numero(d.estudos.avaliacoes_abertas)}</p>
          <p className="mt-1 text-xs text-slate-500">Provas iniciadas e não entregues (inclui as do sistema antigo).</p>
        </Cartao>
      </div>
    </div>
  );
};

export default Painel;
