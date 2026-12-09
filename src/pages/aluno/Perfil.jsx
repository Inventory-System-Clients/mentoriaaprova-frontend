import { useEffect, useState } from "react";
import { Bell, KeyRound, ShieldCheck, User } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api, definirToken } from "../../api/cliente";
import { Botao, Campo, Cartao, CabecalhoCartao, CabecalhoPagina, CarregandoPagina, ErroCarga, useAviso } from "../../components/ui";
import { dataHora } from "../../utils/formato";

const Perfil = () => {
  const avisar = useAviso();
  const { dados: p, erro, carregando, recarregar } = useApi("/aluno/perfil");
  const { dados: avisos, recarregar: recarregarAvisos } = useApi("/aluno/notificacoes");
  const [form, setForm] = useState({ nome: "", telefone: "" });
  const [senhas, setSenhas] = useState({ senhaAtual: "", senhaNova: "", confirma: "" });
  const [salvando, setSalvando] = useState(null);

  useEffect(() => { if (p) setForm({ nome: p.nome, telefone: p.telefone || "" }); }, [p]);
  useEffect(() => {
    if (avisos?.some((a) => !a.lidaEm)) api.post("/aluno/notificacoes/lidas").catch(() => {});
  }, [avisos]);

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

  return (
    <div className="space-y-4">
      <CabecalhoPagina titulo="Perfil" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Cartao>
          <CabecalhoCartao titulo="Seus dados" icone={User} />
          <form onSubmit={salvarPerfil} className="space-y-4 p-4">
            <Campo rotulo="Nome completo" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} autoComplete="name" />
            <Campo rotulo="E-mail" value={p.email} disabled ajuda="Para trocar o e-mail, fale com a equipe (protege sua conta)." />
            <Campo rotulo="WhatsApp" type="tel" inputMode="tel" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} autoComplete="tel" />
            {p.cpf && <Campo rotulo="CPF" value={p.cpf} disabled />}
            <Botao type="submit" carregando={salvando === "perfil"}>Salvar</Botao>
          </form>
        </Cartao>

        <div className="space-y-4">
          <Cartao>
            <CabecalhoCartao titulo="Trocar senha" icone={KeyRound} />
            <form onSubmit={trocarSenha} className="space-y-4 p-4">
              <Campo rotulo="Senha atual" type="password" autoComplete="current-password" value={senhas.senhaAtual} onChange={(e) => setSenhas({ ...senhas, senhaAtual: e.target.value })} />
              <Campo rotulo="Nova senha" type="password" autoComplete="new-password" value={senhas.senhaNova} onChange={(e) => setSenhas({ ...senhas, senhaNova: e.target.value })} ajuda="Mínimo de 8 caracteres, com letras e números." />
              <Campo rotulo="Repita a nova senha" type="password" autoComplete="new-password" value={senhas.confirma} onChange={(e) => setSenhas({ ...senhas, confirma: e.target.value })} />
              <Botao type="submit" variante="secundario" carregando={salvando === "senha"} disabled={!senhas.senhaAtual || !senhas.senhaNova}>Alterar senha</Botao>
            </form>
          </Cartao>
          <Cartao className="p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-500" aria-hidden />
              <div className="text-sm">
                <p className="font-semibold text-marinho-900">Privacidade (LGPD)</p>
                <p className="mt-1 text-slate-600">Usamos seus dados só para a sua preparação: acesso, acompanhamento de desempenho e contato da equipe. Seu CPF não aparece para outros alunos.</p>
                {p.consentimentoLgpdEm ? (
                  <p className="mt-2 text-xs text-slate-500">Ciente desde {dataHora(p.consentimentoLgpdEm)}.</p>
                ) : (
                  <Botao tamanho="sm" variante="secundario" className="mt-3" onClick={aceitarLgpd}>Estou ciente</Botao>
                )}
              </div>
            </div>
          </Cartao>
        </div>
      </div>

      <Cartao id="avisos">
        <CabecalhoCartao titulo="Avisos" icone={Bell} acao={<Botao tamanho="sm" variante="fantasma" onClick={recarregarAvisos}>Atualizar</Botao>} />
        {!avisos?.length ? <p className="px-4 py-3 text-sm text-slate-500">Nenhum aviso por enquanto.</p> : (
          <ul className="divide-y divide-slate-100">
            {avisos.map((a) => (
              <li key={a.id} className="px-4 py-2.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-marinho-900">{!a.lidaEm && <span className="mr-2 inline-block size-2 rounded-full bg-ouro-400 align-middle" aria-label="Novo" />}{a.titulo}</p>
                  <span className="shrink-0 text-xs text-slate-400">{dataHora(a.createdAt)}</span>
                </div>
                {a.mensagem && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{a.mensagem}</p>}
              </li>
            ))}
          </ul>
        )}
      </Cartao>
    </div>
  );
};

export default Perfil;
