import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { qs } from "../../api/cliente";
import { Botao, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Vazio } from "../../components/ui";
import { dataHora } from "../../utils/formato";

const Auditoria = () => {
  const [pagina, setPagina] = useState(1);
  const { dados, erro, carregando, recarregar } = useApi(`/admin/auditoria${qs({ pagina })}`, { manterAnterior: true });
  if (carregando && !dados) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Auditoria" descricao="Quem mudou o quê e quando. Senhas, tokens e CPF nunca aparecem aqui." />
      <Cartao>
        {dados.itens.length === 0 ? <Vazio titulo="Nada registrado ainda" /> : (
          <ul className="divide-y divide-slate-100">
            {dados.itens.map((l) => (
              <li key={l.id} className="px-4 py-2.5 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-medium text-slate-800">{l.acao.replaceAll("_", " ").toLowerCase()} · {l.entidade}{l.entidadeId ? ` #${l.entidadeId}` : ""}</span>
                  <span className="text-xs text-slate-500">{l.Usuario?.nome || "sistema"} · {dataHora(l.createdAt)} · {l.ip}</span>
                </div>
                {Object.keys(l.detalhes || {}).length > 0 && <pre className="mt-1 max-h-32 overflow-auto rounded bg-slate-50 p-2 text-[11px] text-slate-600">{JSON.stringify(l.detalhes, null, 1)}</pre>}
              </li>
            ))}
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
