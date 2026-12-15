import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, definirToken, temToken, aoSessaoExpirar } from "../api/cliente";
import { limparCache } from "../hooks/useApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(temToken());
  const [avisoSessao, setAvisoSessao] = useState("");

  const sair = useCallback((motivo) => {
    definirToken(null);
    limparCache();
    setUsuario(null);
    if (typeof motivo === "string") setAvisoSessao(motivo);
  }, []);

  useEffect(() => {
    aoSessaoExpirar(sair);
    if (!temToken()) return;
    api.get("/auth/me")
      .then(setUsuario)
      // 401 já chama sair() pelo cliente da API; queda de rede ou servidor
      // reiniciando não derrubam a sessão.
      .catch((e) => { if (e?.status === 401 || e?.status === 403) sair(); })
      .finally(() => setCarregando(false));
  }, [sair]);

  const entrar = useCallback(async (email, senha) => {
    const { token, usuario: u } = await api.post("/auth/login", { email, senha });
    definirToken(token);
    limparCache();
    setAvisoSessao("");
    setUsuario(u);
    return u;
  }, []);

  // Conta recém-criada na compra pelo site: já entra logado.
  const entrarComToken = useCallback((token, u) => {
    definirToken(token);
    limparCache();
    setUsuario(u);
  }, []);

  const valor = useMemo(
    () => ({ usuario, carregando, entrar, entrarComToken, sair, avisoSessao, ehEquipe: Boolean(usuario && usuario.papel !== "ALUNO"), atualizar: setUsuario }),
    [usuario, carregando, entrar, entrarComToken, sair, avisoSessao],
  );
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
