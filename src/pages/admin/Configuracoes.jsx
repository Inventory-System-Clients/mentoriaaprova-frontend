import { useEffect, useMemo, useState } from "react";
import { Award, Building2, CreditCard, Medal, TrendingUp } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { Botao, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, cx, useAviso } from "../../components/ui";
import { useAuth } from "../../contexts/AuthContext";

// Cada grupo vira um formulário a partir desta descrição (sem regra fixa no código).
const GRUPOS = [
  { grupo: "progressao", titulo: "Progressão e avaliações", icone: TrendingUp, campos: [
    ["percentualMinimoAvaliacao", "Nota mínima para aprovar uma etapa (%)", "n"],
    ["percentualConclusaoMeta", "Etapas aprovadas para liberar a próxima meta (%)", "n", "Regra do briefing: 80%."],
    ["maxTentativas", "Máximo de tentativas por etapa (0 = ilimitado)", "n"],
    ["esperaEntreTentativasHoras", "Espera entre tentativas reprovadas (horas)", "n"],
    ["segundosPorQuestao", "Cronômetro: segundos por questão (0 = sem)", "n"],
    ["percentualVideoConcluido", "Aula conta como concluída a partir de (%)", "n"],
    ["progressaoLivre", "Progressão livre (sem bloqueios)", "b"],
    ["exigirVideoaulas", "Exigir as videoaulas da etapa antes da avaliação", "b"],
    ["respeitarLiberacoesLegado", "Manter aberto o que já estava liberado no sistema antigo", "b"],
    ["mostrarGabaritoAoFinalizar", "Mostrar gabarito comentado ao entregar", "b"],
  ] },
  { grupo: "gamificacao", titulo: "Gamificação", icone: Award, campos: [
    ["ativa", "Gamificação ativa", "b"],
    ["xpPorQuestaoRespondida", "XP por questão respondida", "n"],
    ["xpPorAcerto", "XP por acerto", "n"],
    ["xpAprovacaoCiclo", "XP por etapa aprovada", "n"],
    ["xpAulaConcluida", "XP por aula concluída", "n"],
    ["metaDiariaXp", "Meta diária (XP)", "n"],
    ["metaDiariaQuestoes", "Meta diária (questões)", "n"],
    ["rankingAtivo", "Ranking entre alunos", "b"],
    ["rankingMostrarNomeCompleto", "Mostrar nome completo no ranking", "b", "Desligado: aparece “Maria S.” (privacidade)."],
    ["mascoteAtivo", "Mascote Aprovinho", "b", "Acompanha o aluno pelo site e muda de humor conforme ele estuda."],
    ["mascoteDiasSaudade", "Dias sem estudar até o mascote sentir saudade", "n"],
  ] },
  { grupo: "ranking", titulo: "Ranking das mentorias", icone: Medal, campos: [
    ["periodoDias", "Período considerado (dias)", "n"],
    ["pontosPorMinutoAula", "Pontos por minuto de aula assistido", "n"],
    ["pontosPorDiaAtivo", "Pontos por dia ativo na plataforma", "n"],
    ["pontosPorProva", "Pontos por prova feita", "n"],
    ["pontosPorAprovacao", "Pontos por etapa aprovada", "n"],
    ["pontosPorAcerto", "Pontos por questão certa", "n"],
    ["pontosPorDuvida", "Pontos por dúvida enviada", "n"],
    ["limiteDuvidas", "Máximo de dúvidas que pontuam no período", "n"],
    ["pontosPorResumo", "Pontos por resumo/anotação de aula", "n", "Conta anotações com 40 caracteres ou mais."],
    ["limiteResumos", "Máximo de resumos que pontuam no período", "n"],
  ] },
  { grupo: "cobranca", titulo: "Cobrança", icone: CreditCard, campos: [
    ["diasAvisoVencimento", "Gerar a renovação e avisar quantos dias antes de vencer", "n", "Pix e boleto: a cobrança e o link saem por WhatsApp nesse dia."],
    ["diasToleranciaInadimplencia", "Dias de tolerância depois do vencimento", "n", "Passou disso sem pagar, o acesso é bloqueado. Pagou, volta sozinho."],
    ["bloquearAcessoInadimplente", "Bloquear o acesso de quem não pagou", "b"],
  ] },
  { grupo: "plataforma", titulo: "Plataforma e suporte", icone: Building2, campos: [
    ["nome", "Nome da plataforma", "t"],
    ["emailSuporte", "E-mail de suporte", "t"],
    ["whatsappSuporte", "WhatsApp de suporte (com DDD)", "t"],
    ["sessoesSimultaneas", "Sessões simultâneas por aluno", "n"],
    ["marcaDaguaVideo", "Marca d'água com identificação do aluno nos vídeos", "b"],
  ] },
];

// Linha de ajuste: rótulo e explicação à esquerda, controle compacto à direita.
const UNIDADE = /\s*\(([^)]*)\)\s*$/;
const Linha = ({ chave, rotulo, tipo, ajuda, valor, alterado, podeEditar, mudar }) => {
  const achada = tipo === "n" ? UNIDADE.exec(rotulo)?.[1] : null;
  const unidade = achada && achada.length <= 8 && !achada.includes("=") ? achada : null;
  const texto = unidade ? rotulo.replace(UNIDADE, "") : rotulo;
  const id = `cfg-${chave}`;
  return (
    <div className={cx("flex items-center justify-between gap-4 px-4 py-2.5", alterado && "bg-ouro-50/60")}>
      <div className="min-w-0">
        <label htmlFor={id} className="block text-[0.8125rem] text-slate-800">{texto}</label>
        {ajuda && <p className="text-[0.7188rem] text-slate-500">{ajuda}</p>}
      </div>
      {tipo === "b" ? (
        <button id={id} type="button" role="switch" aria-checked={Boolean(valor)} disabled={!podeEditar} onClick={() => mudar(!valor)}
          className={cx("relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-50", valor ? "bg-marinho-800" : "bg-slate-300")}>
          <span className={cx("absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform", valor ? "translate-x-4.5" : "translate-x-0.5")} />
        </button>
      ) : (
        <div className={cx("flex shrink-0 items-center rounded-md bg-white ring-1 ring-inset ring-slate-300 focus-within:ring-2 focus-within:ring-marinho-600", tipo === "n" ? "w-28" : "w-full max-w-60")}>
          <input id={id} type={tipo === "n" ? "number" : "text"} min={tipo === "n" ? 0 : undefined} disabled={!podeEditar} value={valor ?? ""}
            onChange={(e) => mudar(tipo === "n" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
            className="min-w-0 flex-1 rounded-md border-0 bg-transparent px-2 py-1 text-right text-[0.8125rem] focus:ring-0 disabled:text-slate-500" />
          {unidade && <span className="max-w-14 truncate pr-2 text-[0.6875rem] text-slate-400" title={unidade}>{unidade}</span>}
        </div>
      )}
    </div>
  );
};

const Configuracoes = () => {
  const { usuario } = useAuth();
  const avisar = useAviso();
  const { dados, erro, carregando, recarregar } = useApi("/admin/configuracoes");
  const [rascunho, setRascunho] = useState({});
  const [secao, setSecao] = useState(GRUPOS[0].grupo);
  const [salvando, setSalvando] = useState(false);
  useEffect(() => { if (dados) setRascunho(structuredClone(dados)); }, [dados]);

  const alterados = useMemo(() => {
    if (!dados) return [];
    return GRUPOS.flatMap((g) => g.campos.filter(([k]) => JSON.stringify(rascunho[g.grupo]?.[k]) !== JSON.stringify(dados[g.grupo]?.[k])).map(([k]) => `${g.grupo}.${k}`));
  }, [dados, rascunho]);

  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const podeEditar = usuario?.papel === "ADMIN";
  const grupoAtivo = GRUPOS.find((g) => g.grupo === secao);
  const gruposAlterados = GRUPOS.filter((g) => alterados.some((a) => a.startsWith(`${g.grupo}.`)));

  const salvar = async () => {
    setSalvando(true);
    try {
      for (const g of gruposAlterados) await api.put(`/admin/configuracoes/${g.grupo}`, rascunho[g.grupo]);
      avisar("Configurações salvas.");
      recarregar();
    } catch (e) { avisar(e.detalhes ? `${e.message} ${Object.values(e.detalhes).flat().join(" ")}` : e.message, "erro"); } finally { setSalvando(false); }
  };

  return (
    <div className="space-y-4 pb-16">
      <CabecalhoPagina titulo="Configurações" descricao={podeEditar ? "Regras da plataforma. Toda alteração fica registrada na auditoria." : "Somente administradores alteram estas regras."} />
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[200px_minmax(0,1fr)]">
        <nav className="flex gap-1 overflow-x-auto md:sticky md:top-16 md:flex-col" aria-label="Seções">
          {GRUPOS.map((g) => {
            const n = alterados.filter((a) => a.startsWith(`${g.grupo}.`)).length;
            return (
              <button key={g.grupo} type="button" onClick={() => setSecao(g.grupo)} aria-current={secao === g.grupo}
                className={cx("flex shrink-0 items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[0.8125rem] font-medium", secao === g.grupo ? "bg-white text-marinho-900 ring-1 ring-slate-200" : "text-slate-600 hover:bg-slate-200/50")}>
                <g.icone className={cx("size-4", secao === g.grupo ? "text-ouro-500" : "text-slate-400")} aria-hidden />
                <span className="flex-1 whitespace-nowrap">{g.titulo}</span>
                {n > 0 && <span className="size-1.5 rounded-full bg-ouro-500" title={`${n} alteração(ões) não salva(s)`} />}
              </button>
            );
          })}
        </nav>
        <Cartao>
          <div className="border-b border-slate-100 px-4 py-2.5">
            <h2 className="text-[0.8125rem] font-semibold text-marinho-900">{grupoAtivo.titulo}</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {grupoAtivo.campos.map(([chave, rotulo, tipo, ajuda]) => (
              <Linha key={chave} chave={chave} rotulo={rotulo} tipo={tipo} ajuda={ajuda} podeEditar={podeEditar}
                valor={rascunho[secao]?.[chave]} alterado={alterados.includes(`${secao}.${chave}`)}
                mudar={(x) => setRascunho((r) => ({ ...r, [secao]: { ...r[secao], [chave]: x } }))} />
            ))}
          </div>
        </Cartao>
      </div>

      {alterados.length > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-3">
          <div className="flex w-full max-w-lg animate-surgir items-center gap-3 rounded-lg bg-marinho-900 py-2 pl-4 pr-2 text-[0.8125rem] text-white shadow-flutuante">
            <span className="flex-1">{alterados.length} alteração(ões) em {gruposAlterados.map((g) => g.titulo.split(" ")[0].toLowerCase()).join(", ")}</span>
            <button type="button" onClick={() => setRascunho(structuredClone(dados))} className="rounded px-2 py-1 text-marinho-200 hover:text-white">Descartar</button>
            <Botao tamanho="sm" variante="destaque" onClick={salvar} carregando={salvando}>Salvar</Botao>
          </div>
        </div>
      )}
    </div>
  );
};

export default Configuracoes;
