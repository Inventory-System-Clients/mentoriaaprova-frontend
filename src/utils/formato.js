const TZ = "America/Fortaleza";

export const dinheiro = (centavos) => (Number(centavos || 0) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
// Datas sem hora ("2026-12-09") são mostradas como estão: convertê-las com fuso
// voltaria um dia (meia-noite UTC = 21h do dia anterior em Fortaleza).
export const data = (v) => {
  if (!v) return "—";
  const soData = typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.exec(v);
  if (soData) return v.split("-").reverse().join("/");
  return new Date(v).toLocaleDateString("pt-BR", { timeZone: TZ });
};
export const dataHora = (v) => (v ? new Date(v).toLocaleString("pt-BR", { timeZone: TZ, dateStyle: "short", timeStyle: "short" }) : "—");
export const numero = (v) => Number(v || 0).toLocaleString("pt-BR");
export const pct = (v) => (v === null || v === undefined ? "—" : `${Math.round(Number(v))}%`);

export const relativo = (v) => {
  if (!v) return "nunca";
  const seg = Math.round((Date.now() - new Date(v).getTime()) / 1000);
  if (seg < 60) return "agora";
  if (seg < 3600) return `há ${Math.floor(seg / 60)} min`;
  if (seg < 86400) return `há ${Math.floor(seg / 3600)} h`;
  const dias = Math.floor(seg / 86400);
  return dias === 1 ? "ontem" : `há ${dias} dias`;
};

export const telefone = (v) => {
  const d = String(v || "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return v || "—";
};

export const saudacao = () => {
  const h = Number(new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: TZ }));
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
};

export const primeiroNome = (nome) => String(nome || "").trim().split(/\s+/)[0] || "";

export const TIPO_CICLO = { conteudo: "Conteúdo", revisao: "Revisão", estudo_reverso: "Estudo reverso" };
export const PAPEL = { ADMIN: "Administrador", GESTOR: "Gestor", PROFESSOR: "Professor", ATENDENTE: "Atendente", ALUNO: "Aluno" };
