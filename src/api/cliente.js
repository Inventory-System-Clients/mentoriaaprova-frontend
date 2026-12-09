// Cliente HTTP único da aplicação. O token fica em memória + localStorage;
// 401 em rota autenticada derruba a sessão e volta para o login.

const BASE = (import.meta.env.VITE_API_URL || "http://localhost:3333").replace(/\/$/, "");
const CHAVE_TOKEN = "ma_token";

let token = localStorage.getItem(CHAVE_TOKEN);
let aoExpirar = () => {};
let aoMutar = () => {};
// Chamado depois de toda gravação bem-sucedida (o cache de telas usa isso).
export const definirAoMutar = (fn) => { aoMutar = fn; };

export const definirToken = (novo) => {
  token = novo;
  if (novo) localStorage.setItem(CHAVE_TOKEN, novo);
  else localStorage.removeItem(CHAVE_TOKEN);
};
export const temToken = () => Boolean(token);
export const aoSessaoExpirar = (fn) => { aoExpirar = fn; };

export class ErroApi extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes;
  }
}

const requisicao = async (metodo, caminho, corpo, { sinal } = {}) => {
  let resposta;
  try {
    resposta = await fetch(`${BASE}/api${caminho}`, {
      method: metodo,
      headers: {
        ...(corpo !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
      signal: sinal,
    });
  } catch (erro) {
    if (erro.name === "AbortError") throw erro;
    throw new ErroApi(0, "Sem conexão com o servidor. Verifique sua internet e tente de novo.");
  }
  if (metodo !== "GET" && resposta.ok) aoMutar(caminho);
  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    if (resposta.status === 401 && token && !caminho.startsWith("/auth/login")) aoExpirar(dados.error);
    throw new ErroApi(resposta.status, dados.error || "Não foi possível concluir. Tente novamente.", dados.detalhes);
  }
  return dados;
};

export const api = {
  get: (c, o) => requisicao("GET", c, undefined, o),
  post: (c, b, o) => requisicao("POST", c, b ?? {}, o),
  put: (c, b, o) => requisicao("PUT", c, b ?? {}, o),
  del: (c, o) => requisicao("DELETE", c, undefined, o),
};

export const qs = (params) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params || {})) if (v !== undefined && v !== null && v !== "") p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
};
