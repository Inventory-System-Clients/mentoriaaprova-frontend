import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CornerDownLeft, Search, User } from "lucide-react";
import { api, qs } from "../../api/cliente";
import { cx } from "../ui";

const normalizar = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Paleta de comandos (Ctrl/⌘ + K): vai para qualquer tela e, na equipe,
// encontra alunos pelo nome, e-mail ou telefone sem sair do teclado.
export const PaletaComandos = ({ aberta, aoFechar, itens, buscaAlunos }) => {
  const navegar = useNavigate();
  const [termo, setTermo] = useState("");
  const [indice, setIndice] = useState(0);
  const [alunos, setAlunos] = useState([]);
  const entrada = useRef(null);

  useEffect(() => {
    if (!aberta) return;
    setTermo("");
    setIndice(0);
    setAlunos([]);
    setTimeout(() => entrada.current?.focus(), 0);
  }, [aberta]);

  useEffect(() => {
    if (!buscaAlunos || termo.trim().length < 2) return setAlunos([]);
    const c = new AbortController();
    const t = setTimeout(() => {
      api.get(`/admin/alunos${qs({ busca: termo.trim(), porPagina: 6 })}`, { sinal: c.signal })
        .then((r) => setAlunos(r.itens.map((a) => ({ rotulo: a.nome, detalhe: a.email, icone: User, para: `/admin/alunos/${a.id}`, grupo: "Alunos" }))))
        .catch(() => {});
    }, 180);
    return () => { clearTimeout(t); c.abort(); };
  }, [termo, buscaAlunos]);

  const resultados = useMemo(() => {
    const t = normalizar(termo.trim());
    const telas = itens.filter((i) => !t || normalizar(`${i.rotulo} ${i.palavras || ""}`).includes(t));
    return [...alunos, ...telas].slice(0, 12);
  }, [termo, itens, alunos]);

  useEffect(() => setIndice(0), [resultados.length]);

  if (!aberta) return null;

  const ir = (item) => {
    aoFechar();
    navegar(item.para);
  };
  const tecla = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIndice((i) => Math.min(resultados.length - 1, i + 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setIndice((i) => Math.max(0, i - 1)); }
    if (e.key === "Enter" && resultados[indice]) ir(resultados[indice]);
    if (e.key === "Escape") aoFechar();
  };

  let grupoAnterior = null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-marinho-950/40 px-3 pt-[12vh]" onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className="w-full max-w-lg animate-surgir overflow-hidden rounded-xl bg-white shadow-flutuante ring-1 ring-slate-200" role="dialog" aria-modal="true" aria-label="Paleta de comandos">
        <div className="flex items-center gap-2 border-b border-slate-100 px-3.5">
          <Search className="size-4 text-slate-400" aria-hidden />
          <input
            ref={entrada}
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            onKeyDown={tecla}
            placeholder={buscaAlunos ? "Ir para… ou buscar aluno por nome, e-mail, telefone" : "Ir para…"}
            className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
            role="combobox"
            aria-expanded="true"
            aria-controls="paleta-lista"
            aria-activedescendant={resultados[indice] ? `paleta-${indice}` : undefined}
          />
          <kbd className="rounded border border-slate-200 px-1.5 text-[0.625rem] text-slate-400">esc</kbd>
        </div>
        <ul id="paleta-lista" role="listbox" className="max-h-80 overflow-y-auto py-1">
          {resultados.length === 0 && <li className="px-4 py-6 text-center text-[0.8125rem] text-slate-400">Nada encontrado.</li>}
          {resultados.map((r, i) => {
            const cabecalho = r.grupo !== grupoAnterior ? r.grupo : null;
            grupoAnterior = r.grupo;
            return (
              <li key={`${r.para}-${i}`}>
                {cabecalho && <p className="px-3.5 pb-1 pt-2 text-[0.625rem] font-semibold uppercase tracking-wider text-slate-400">{cabecalho}</p>}
                <button
                  id={`paleta-${i}`}
                  type="button"
                  role="option"
                  aria-selected={i === indice}
                  onMouseEnter={() => setIndice(i)}
                  onClick={() => ir(r)}
                  className={cx("flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[0.8125rem]", i === indice ? "bg-marinho-50 text-marinho-900" : "text-slate-700")}
                >
                  <r.icone className="size-4 shrink-0 text-slate-400" aria-hidden />
                  <span className="flex-1 truncate">{r.rotulo}{r.detalhe && <span className="ml-2 text-slate-400">{r.detalhe}</span>}</span>
                  {i === indice && <CornerDownLeft className="size-3.5 text-slate-400" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

// Atalho global Ctrl/⌘ + K.
export const useAtalhoPaleta = (abrir) => {
  useEffect(() => {
    const f = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        abrir();
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [abrir]);
};
