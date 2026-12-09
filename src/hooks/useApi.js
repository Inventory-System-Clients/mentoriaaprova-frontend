import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../api/cliente";

// Busca dados com estados de carregando/erro, cancelamento ao desmontar e
// recarregar(). Evita requisições duplicadas ao trocar de tela rápido.
export const useApi = (caminho, { ativo = true } = {}) => {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(Boolean(caminho && ativo));
  const controle = useRef(null);

  const carregar = useCallback(async () => {
    if (!caminho || !ativo) return;
    controle.current?.abort();
    const c = new AbortController();
    controle.current = c;
    setCarregando(true);
    setErro(null);
    try {
      const r = await api.get(caminho, { sinal: c.signal });
      if (!c.signal.aborted) setDados(r);
    } catch (e) {
      if (e.name !== "AbortError") setErro(e);
    } finally {
      if (!c.signal.aborted) setCarregando(false);
    }
  }, [caminho, ativo]);

  useEffect(() => {
    carregar();
    return () => controle.current?.abort();
  }, [carregar]);

  return { dados, erro, carregando, recarregar: carregar, setDados };
};
