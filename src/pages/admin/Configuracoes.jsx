import { useEffect, useState } from "react";
import { Award, Building2, CreditCard, TrendingUp } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { Alternador, Botao, Campo, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, useAviso } from "../../components/ui";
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
  ] },
  { grupo: "cobranca", titulo: "Cobrança", icone: CreditCard, campos: [
    ["diasAvisoVencimento", "Avisar vencimento com antecedência (dias)", "n"],
    ["diasToleranciaInadimplencia", "Tolerância antes de suspender (dias)", "n"],
    ["tentativasRecobranca", "Tentativas de recobrança", "n"],
    ["intervaloRecobrancaDias", "Intervalo entre recobranças (dias)", "n"],
    ["bloquearAcessoInadimplente", "Suspender acesso de inadimplentes", "b"],
  ] },
  { grupo: "plataforma", titulo: "Plataforma e suporte", icone: Building2, campos: [
    ["nome", "Nome da plataforma", "t"],
    ["emailSuporte", "E-mail de suporte", "t"],
    ["whatsappSuporte", "WhatsApp de suporte (com DDD)", "t"],
    ["sessoesSimultaneas", "Sessões simultâneas por aluno", "n"],
    ["marcaDaguaVideo", "Marca d'água com identificação do aluno nos vídeos", "b"],
  ] },
];

const Grupo = ({ def, valores, podeEditar, aoSalvar }) => {
  const avisar = useAviso();
  const [v, setV] = useState(valores);
  const [salvando, setSalvando] = useState(false);
  useEffect(() => setV(valores), [valores]);
  const mudou = JSON.stringify(v) !== JSON.stringify(valores);
  const salvar = async () => {
    setSalvando(true);
    try { await api.put(`/admin/configuracoes/${def.grupo}`, v); avisar("Configurações salvas."); aoSalvar(); } catch (e) { avisar(e.detalhes ? `${e.message} ${Object.values(e.detalhes).flat().join(" ")}` : e.message, "erro"); } finally { setSalvando(false); }
  };
  return (
    <Cartao>
      <CabecalhoCartao titulo={def.titulo} icone={def.icone} acao={podeEditar && <Botao tamanho="sm" onClick={salvar} carregando={salvando} disabled={!mudou}>Salvar</Botao>} />
      <div className="grid gap-x-6 gap-y-3 p-5 sm:grid-cols-2">
        {def.campos.map(([chave, rotulo, tipo, ajuda]) =>
          tipo === "b" ? (
            <div key={chave} className="sm:col-span-2"><Alternador rotulo={rotulo} descricao={ajuda} marcado={Boolean(v[chave])} disabled={!podeEditar} onChange={(x) => setV({ ...v, [chave]: x })} /></div>
          ) : (
            <Campo key={chave} rotulo={rotulo} ajuda={ajuda} type={tipo === "n" ? "number" : "text"} min={tipo === "n" ? 0 : undefined} disabled={!podeEditar} value={v[chave] ?? ""} onChange={(e) => setV({ ...v, [chave]: tipo === "n" ? Number(e.target.value) : e.target.value })} />
          ),
        )}
      </div>
    </Cartao>
  );
};

const Configuracoes = () => {
  const { usuario } = useAuth();
  const { dados, erro, carregando, recarregar } = useApi("/admin/configuracoes");
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const podeEditar = usuario?.papel === "ADMIN";
  return (
    <div className="space-y-6">
      <CabecalhoPagina titulo="Configurações" descricao={podeEditar ? "Regras da plataforma. Toda alteração fica registrada na auditoria." : "Somente administradores alteram estas regras."} />
      {GRUPOS.map((g) => <Grupo key={g.grupo} def={g} valores={dados[g.grupo]} podeEditar={podeEditar} aoSalvar={recarregar} />)}
    </div>
  );
};

export default Configuracoes;
