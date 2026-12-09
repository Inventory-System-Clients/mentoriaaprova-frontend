import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { qs } from "../../api/cliente";
import { Botao, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Iniciais, Vazio } from "../../components/ui";
import { dataHora, primeiroNome, relativo } from "../../utils/formato";

const Auditoria = () => {
  const [pagina, setPagina] = useState(1);
  const { dados, erro, carregando, recarregar } = useApi(`/admin/auditoria${qs({ pagina })}`, { manterAnterior: true });
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Auditoria" descricao="Quem mudou o quê e quando. Clique numa linha para ver o detalhe. Senhas, tokens e CPF nunca aparecem aqui." />
      <Cartao>
        {dados.itens.length === 0 ? <Vazio titulo="Nada registrado ainda" /> : (
          <ul className="divide-y divide-slate-100">
            {dados.itens.map((l) => {
              const det = Object.keys(l.detalhes || {}).length > 0;
              const linha = (
                <div className="flex min-w-0 items-center gap-3">
                  <Iniciais nome={l.Usuario?.nome || "Sistema"} className="size-6 text-[0.625rem]" />
                  <p className="min-w-0 flex-1 truncate text-[0.8125rem] text-slate-800">
                    <strong className="font-medium">{primeiroNome(l.Usuario?.nome) || "Sistema"}</strong> <span className="text-slate-600">{l.acao.replaceAll("_", " ").toLowerCase()}</span> <span className="text-slate-400">{l.entidade}{l.entidadeId ? ` #${l.entidadeId}` : ""}</span>
                  </p>
                  <span className="hidden shrink-0 text-[0.7188rem] text-slate-400 sm:inline">{l.ip}</span>
                  <span className="shrink-0 text-[0.7188rem] tabular-nums text-slate-500" title={dataHora(l.createdAt)}>{relativo(l.createdAt)}</span>
                </div>
              );
              return (
                <li key={l.id} className="px-4 py-2">
                  {det ? (
                    <details className="group">
                      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">{linha}</summary>
                      <pre className="ml-9 mt-1.5 max-h-48 overflow-auto rounded bg-slate-50 p-2 font-mono text-[0.6875rem] text-slate-600">{JSON.stringify(l.detalhes, null, 2)}</pre>
                    </details>
                  ) : linha}
                </li>
              );
            })}
          </ul>
        )}
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-4 py-2.5 text-sm text-slate-500">
          <Botao tamanho="sm" variante="secundario" icone={ChevronLeft} onClick={() => setPagina((p) => p - 1)} disabled={pagina <= 1} aria-label="Página anterior" />
          <span>{pagina} de {dados.paginas}</span>
          <Botao tamanho="sm" variante="secundario" icone={ChevronRight} onClick={() => setPagina((p) => p + 1)} disabled={pagina >= dados.paginas} aria-label="Próxima página" />
        </div>
      </Cartao>
    </div>
  );
};

export default Auditoria;
