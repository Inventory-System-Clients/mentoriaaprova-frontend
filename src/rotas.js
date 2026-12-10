import { lazy } from "react";

// Registro único das telas. Cada uma é um pacote separado, mas pode ser
// pré-carregada: ao passar o mouse no menu e, após o login, todas as da área
// do usuário em segundo plano — trocar de aba não espera download.
const telas = {
  login: () => import("./pages/publico/Login"),
  redefinir: () => import("./pages/publico/RedefinirSenha"),
  planosPublico: () => import("./pages/publico/Planos"),
  pagar: () => import("./pages/publico/Pagar"),
  inicio: () => import("./pages/aluno/Inicio"),
  mentorias: () => import("./pages/aluno/Mentorias"),
  trilha: () => import("./pages/aluno/Trilha"),
  avaliacao: () => import("./pages/aluno/Avaliacao"),
  aula: () => import("./pages/aluno/Aula"),
  gravadas: () => import("./pages/aluno/AulasGravadas"),
  desempenho: () => import("./pages/aluno/Desempenho"),
  conquistas: () => import("./pages/aluno/Conquistas"),
  perfil: () => import("./pages/aluno/Perfil"),
  assinatura: () => import("./pages/aluno/Assinatura"),
  painel: () => import("./pages/admin/Painel"),
  risco: () => import("./pages/admin/Risco"),
  alunos: () => import("./pages/admin/Alunos"),
  alunoDetalhe: () => import("./pages/admin/AlunoDetalhe"),
  mentoriasAdmin: () => import("./pages/admin/Mentorias"),
  mentoriaDetalhe: () => import("./pages/admin/MentoriaDetalhe"),
  duvidasAdmin: () => import("./pages/admin/Duvidas"),
  whatsapp: () => import("./pages/admin/Whatsapp"),
  financeiro: () => import("./pages/admin/Financeiro"),
  configuracoes: () => import("./pages/admin/Configuracoes"),
  sistemaAntigo: () => import("./pages/admin/SistemaAntigo"),
  auditoria: () => import("./pages/admin/Auditoria"),
  reportes: () => import("./pages/admin/Reportes"),
};

export const Telas = Object.fromEntries(Object.entries(telas).map(([k, f]) => [k, lazy(f)]));

const carregadas = new Set();
export const precarregarTela = (nome) => {
  if (!nome || carregadas.has(nome) || !telas[nome]) return;
  carregadas.add(nome);
  telas[nome]().catch(() => carregadas.delete(nome));
};

const GRUPO_ALUNO = ["inicio", "mentorias", "trilha", "avaliacao", "aula", "gravadas", "desempenho", "conquistas", "perfil", "assinatura"];
const GRUPO_EQUIPE = ["painel", "alunos", "alunoDetalhe", "risco", "mentoriasAdmin", "mentoriaDetalhe", "duvidasAdmin", "whatsapp", "financeiro", "configuracoes", "sistemaAntigo", "auditoria", "reportes"];

// Baixa as telas da área em momentos ociosos do navegador.
export const precarregarArea = (equipe) => {
  const fila = [...(equipe ? GRUPO_EQUIPE : []), ...GRUPO_ALUNO];
  const ocioso = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  const proximo = () => {
    const nome = fila.shift();
    if (!nome) return;
    precarregarTela(nome);
    ocioso(proximo);
  };
  ocioso(proximo);
};

// Rota → tela e dados a pré-carregar no hover.
export const ROTA_TELA = {
  "/aluno": ["inicio", "/aluno/inicio"],
  "/aluno/mentorias": ["mentorias", "/aluno/mentorias"],
  "/aluno/aulas-gravadas": ["gravadas", "/aluno/aulas-gravadas"],
  "/aluno/desempenho": ["desempenho", "/aluno/desempenho"],
  "/aluno/conquistas": ["conquistas", "/aluno/gamificacao"],
  "/aluno/assinatura": ["assinatura", "/aluno/assinatura"],
  "/aluno/perfil": ["perfil", "/aluno/perfil"],
  "/admin": ["painel", "/admin/dashboard"],
  "/admin/risco": ["risco", "/admin/risco"],
  "/admin/alunos": ["alunos", null],
  "/admin/mentorias": ["mentoriasAdmin", "/admin/mentorias"],
  "/admin/duvidas": ["duvidasAdmin", "/admin/duvidas?status=aberta"],
  "/admin/whatsapp": ["whatsapp", "/admin/whatsapp"],
  "/admin/reportes": ["reportes", "/admin/reportes?status=pendente"],
  "/admin/financeiro": ["financeiro", "/admin/planos"],
  "/admin/configuracoes": ["configuracoes", "/admin/configuracoes"],
  "/admin/sistema-antigo": ["sistemaAntigo", "/admin/legado"],
  "/admin/auditoria": ["auditoria", "/admin/auditoria"],
};
