import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api } from "../../api/cliente";
import { Botao, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, FaixaNumeros, Numero, Selo, useAviso } from "../../components/ui";
import { dataHora, relativo } from "../../utils/formato";

const ROTULOS = { usuarios: "Usuários", estrutura: "Estrutura", matriculas: "Matrículas", questoes: "Questões", avaliacoes: "Avaliações", progresso: "Progresso", videoaulas: "Videoaulas", progressoVideo: "Progresso de vídeo" };
const resumo = (r) => Object.entries(r || {}).filter(([k]) => ROTULOS[k]).map(([k, v]) => `${ROTULOS[k]}: ${typeof v === "object" ? Object.entries(v).map(([a, b]) => `${a} ${b}`).join(", ") : v}`);

const SistemaAntigo = () => {
  const avisar = useAviso();
  const { dados, erro, carregando, recarregar } = useApi("/admin/legado");
  useEffect(() => {
    if (!dados?.emAndamento) return undefined;
    const t = setInterval(recarregar, 5000);
    return () => clearInterval(t);
  }, [dados?.emAndamento, recarregar]);
  const sincronizar = async (completo) => {
    try { await api.post("/admin/legado/sincronizar", { completo }); avisar("Sincronização iniciada."); recarregar(); } catch (e) { avisar(e.message, "erro"); }
  };
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Sistema antigo" descricao={`Leitura contínua (somente leitura) de ${dados.url}. Nada é alterado lá.`}
        acoes={<><Botao variante="secundario" onClick={() => sincronizar(true)} disabled={dados.emAndamento || !dados.configurado}>Reler tudo</Botao><Botao icone={RefreshCw} onClick={() => sincronizar(false)} carregando={dados.emAndamento} disabled={!dados.configurado}>Sincronizar agora</Botao></>} />
      {(() => {
        const ultima = dados.historico.find((h) => h.status === "concluida");
        return (
          <FaixaNumeros>
            <Numero rotulo="Situação" valor={!dados.configurado ? "Sem chave" : dados.emAndamento ? "Sincronizando…" : "Conectado"} tom={!dados.configurado ? "perigo" : "sucesso"} detalhe={dados.configurado ? "somente leitura" : "LEGADO_EXPORT_KEY"} />
            <Numero rotulo="Última leitura" valor={ultima ? relativo(ultima.inicio) : "—"} detalhe={ultima ? dataHora(ultima.inicio) : "nenhuma concluída"} />
            <Numero rotulo="Automática" valor={dados.intervaloMinutos ? `a cada ${dados.intervaloMinutos} min` : "desligada"} detalhe="novidades do sistema antigo" />
          </FaixaNumeros>
        );
      })()}
      <p className="text-[0.7812rem] text-slate-500">Alunos, matrículas, metas, questões, avaliações e videoaulas feitos no sistema antigo aparecem aqui; as notas antigas são recalculadas pelo gabarito.</p>
      <Cartao>
        <CabecalhoCartao titulo="Histórico" />
        <ul className="divide-y divide-slate-100">
          {dados.historico.map((s) => (
            <li key={s.id} className="px-4 py-2 text-[0.8125rem]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-slate-800">{dataHora(s.inicio)} · {s.resumo?.modo || "—"} · {s.origem}</span>
                <Selo tom={s.status === "concluida" ? "sucesso" : s.status === "falhou" ? "perigo" : "alerta"}>{s.status}</Selo>
              </div>
              <p className="mt-1 text-xs text-slate-500">{resumo(s.resumo).join(" · ")}</p>
              {s.erro && <p className="mt-1 text-xs text-red-600">{s.erro.split("\n")[0]}</p>}
            </li>
          ))}
        </ul>
      </Cartao>
    </div>
  );
};

export default SistemaAntigo;
