import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api, definirToken } from "../../api/cliente";
import { Abas, Alternador, Botao, Campo, Cartao, CabecalhoPagina, CarregandoPagina, ErroCarga, Iniciais, cx, useAviso } from "../../components/ui";
import { dataHora } from "../../utils/formato";

// Força da senha por critérios simples e explicáveis (sem biblioteca).
const forca = (s) => {
  if (!s) return null;
  const criterios = [s.length >= 8, /[a-z]/i.test(s) && /\d/.test(s), s.length >= 12, /[^a-z0-9]/i.test(s) || /[A-Z]/.test(s) && /[a-z]/.test(s)];
  const n = criterios.filter(Boolean).length;
  if (!criterios[0] || !criterios[1]) return { n: 1, rotulo: "Fraca: use 8+ caracteres com letras e números", cor: "bg-red-500" };
  return n >= 4 ? { n: 4, rotulo: "Forte", cor: "bg-emerald-500" } : n === 3 ? { n: 3, rotulo: "Boa", cor: "bg-emerald-400" } : { n: 2, rotulo: "Razoável", cor: "bg-ouro-400" };
};

const Secao = ({ titulo, descricao, children }) => (
  <div className="grid gap-3 border-b border-slate-100 px-4 py-4 last:border-0 md:grid-cols-[220px_minmax(0,1fr)] md:gap-6">
    <div>
      <h2 className="text-[0.8125rem] font-semibold text-marinho-900">{titulo}</h2>
      {descricao && <p className="mt-0.5 text-[0.75rem] text-slate-500">{descricao}</p>}
    </div>
    <div className="max-w-md">{children}</div>
  </div>
);

const Perfil = () => {
  const avisar = useAviso();
  const [params, setParams] = useSearchParams();
  const aba = params.get("aba") || "dados";
  const { dados: p, erro, carregando, recarregar } = useApi("/aluno/perfil");
  const [form, setForm] = useState({ nome: "", telefone: "" });
  const [senhas, setSenhas] = useState({ senhaAtual: "", senhaNova: "", confirma: "" });
  const [salvando, setSalvando] = useState(null);

  useEffect(() => { if (p) setForm({ nome: p.nome, telefone: p.telefone || "" }); }, [p]);

  const salvarPerfil = async (e) => {
    e.preventDefault();
    setSalvando("perfil");
    try {
      await api.put("/aluno/perfil", form);
      avisar("Dados atualizados.");
      recarregar();
    } catch (err) { avisar(err.message, "erro"); } finally { setSalvando(null); }
  };

  const trocarSenha = async (e) => {
    e.preventDefault();
    if (senhas.senhaNova !== senhas.confirma) return avisar("As senhas novas não conferem.", "erro");
    setSalvando("senha");
    try {
      const r = await api.post("/auth/senha", { senhaAtual: senhas.senhaAtual, senhaNova: senhas.senhaNova });
      definirToken(r.token);
      setSenhas({ senhaAtual: "", senhaNova: "", confirma: "" });
      avisar("Senha alterada. As outras sessões foram encerradas.");
    } catch (err) { avisar(err.message, "erro"); } finally { setSalvando(null); }
  };

  const aceitarLgpd = async () => {
    await api.put("/aluno/perfil", { aceitarLgpd: true }).catch((e) => avisar(e.message, "erro"));
    recarregar();
  };

  if (carregando && !p) return <CarregandoPagina />;
  if (erro) return <ErroCarga erro={erro} tentarDeNovo={recarregar} />;
  const f = forca(senhas.senhaNova);
  const alterado = form.nome !== p.nome || form.telefone !== (p.telefone || "");
  const confere = !senhas.confirma || senhas.confirma === senhas.senhaNova;

  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Perfil" />
      <div className="flex items-center gap-3">
        <Iniciais nome={p.nome} className="size-11 text-sm" />
        <div className="min-w-0">
          <p className="truncate text-[0.9375rem] font-semibold text-marinho-900">{p.nome}</p>
          <p className="truncate text-[0.7812rem] text-slate-500">{p.email}</p>
        </div>
      </div>
      <Abas valor={aba} onChange={(v) => setParams(v === "dados" ? {} : { aba: v }, { replace: true })}
        abas={[{ valor: "dados", rotulo: "Dados pessoais" }, { valor: "seguranca", rotulo: "Senha e segurança" }, { valor: "notificacoes", rotulo: "Notificações" }, { valor: "privacidade", rotulo: "Privacidade" }]} />

      <Cartao>
        {aba === "dados" && (
          <form onSubmit={salvarPerfil}>
            <Secao titulo="Identificação" descricao="Como a equipe e o sistema te chamam.">
              <div className="space-y-3">
                <Campo rotulo="Nome completo" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} autoComplete="name" />
                {p.cpf && <Campo rotulo="CPF" value={p.cpf} disabled />}
              </div>
            </Secao>
            <Secao titulo="Contato" descricao="O WhatsApp é por onde a equipe te acompanha.">
              <div className="space-y-3">
                <Campo rotulo="E-mail" value={p.email} disabled ajuda="Para trocar o e-mail, fale com a equipe (protege sua conta)." />
                <Campo rotulo="WhatsApp" type="tel" inputMode="tel" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} autoComplete="tel" />
              </div>
            </Secao>
            <div className="flex justify-end border-t border-slate-100 px-4 py-2.5">
              <Botao type="submit" carregando={salvando === "perfil"} disabled={!alterado}>Salvar</Botao>
            </div>
          </form>
        )}

        {aba === "seguranca" && (
          <form onSubmit={trocarSenha}>
            <Secao titulo="Trocar senha" descricao="Ao trocar, as sessões em outros aparelhos são encerradas.">
              <div className="space-y-3">
                <Campo rotulo="Senha atual" type="password" autoComplete="current-password" value={senhas.senhaAtual} onChange={(e) => setSenhas({ ...senhas, senhaAtual: e.target.value })} />
                <div>
                  <Campo rotulo="Nova senha" type="password" autoComplete="new-password" value={senhas.senhaNova} onChange={(e) => setSenhas({ ...senhas, senhaNova: e.target.value })} />
                  {f && (
                    <div className="mt-1.5" aria-live="polite">
                      <div className="flex gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={cx("h-1 flex-1 rounded-full", i <= f.n ? f.cor : "bg-slate-200")} />)}</div>
                      <p className="mt-1 text-[0.7188rem] text-slate-500">{f.rotulo}</p>
                    </div>
                  )}
                </div>
                <Campo rotulo="Repita a nova senha" type="password" autoComplete="new-password" value={senhas.confirma} onChange={(e) => setSenhas({ ...senhas, confirma: e.target.value })} erro={confere ? undefined : "As senhas não conferem."} />
              </div>
            </Secao>
            <div className="flex justify-end border-t border-slate-100 px-4 py-2.5">
              <Botao type="submit" carregando={salvando === "senha"} disabled={!senhas.senhaAtual || !senhas.senhaNova || !confere || f?.n < 2}>Alterar senha</Botao>
            </div>
          </form>
        )}

        {aba === "notificacoes" && (
          <Secao titulo="Notificações" descricao="Como o Aprovinho e a equipe falam com você.">
            <Alternador rotulo="Mensagens do Aprovinho no WhatsApp"
              descricao={p.telefone ? `Lembretes quando você some, parabéns pelas sequências e aviso de dúvida respondida, no ${p.telefone}. No máximo 2 por semana.` : "Cadastre seu WhatsApp na aba Dados para receber."}
              marcado={p.preferencias?.whatsappAprovinho !== false}
              disabled={salvando === "prefs"}
              onChange={async (v) => {
                setSalvando("prefs");
                try {
                  await api.put("/aluno/perfil", { preferencias: { ...(p.preferencias || {}), whatsappAprovinho: v } });
                  avisar(v ? "Pronto, o Aprovinho vai falar com você no WhatsApp." : "Combinado, sem mensagens no WhatsApp.");
                  recarregar();
                } catch (err) { avisar(err.message, "erro"); } finally { setSalvando(null); }
              }} />
          </Secao>
        )}

        {aba === "privacidade" && (
          <Secao titulo="LGPD" descricao="Como usamos seus dados.">
            <div className="flex items-start gap-3 text-[0.8125rem]">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-500" aria-hidden />
              <div>
                <p className="text-slate-600">Usamos seus dados só para a sua preparação: acesso, acompanhamento de desempenho e contato da equipe. Seu CPF não aparece para outros alunos.</p>
                {p.consentimentoLgpdEm ? (
                  <p className="mt-2 text-[0.75rem] text-slate-500">Ciente desde {dataHora(p.consentimentoLgpdEm)}.</p>
                ) : (
                  <Botao tamanho="sm" variante="secundario" className="mt-3" onClick={aceitarLgpd}>Estou ciente</Botao>
                )}
              </div>
            </div>
          </Secao>
        )}
      </Cartao>
    </div>
  );
};

export default Perfil;
