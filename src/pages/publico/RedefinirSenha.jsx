import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { api } from "../../api/cliente";
import { Botao, Campo, Cartao } from "../../components/ui";

const RedefinirSenha = () => {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [senha, setSenha] = useState("");
  const [confirma, setConfirma] = useState("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    if (senha !== confirma) return setErro("As senhas não conferem.");
    setErro("");
    setEnviando(true);
    try {
      await api.post("/auth/redefinir-senha", { token, senhaNova: senha });
      setOk(true);
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="grid min-h-dvh place-items-center bg-slate-50 px-4">
      <Cartao className="w-full max-w-sm p-6">
        <img src="/logo.png" alt="Mentoria Aprova" className="mx-auto mb-6 h-12 w-auto" width="144" height="48" />
        {ok ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto size-10 text-emerald-500" aria-hidden />
            <p className="mt-3 font-semibold text-marinho-900">Senha criada!</p>
            <Link to="/login" className="mt-4 inline-block text-sm font-medium text-marinho-700 hover:underline">Ir para o login</Link>
          </div>
        ) : !token ? (
          <p className="text-center text-sm text-slate-600">Link incompleto. Peça um novo link à equipe.</p>
        ) : (
          <form onSubmit={enviar} className="space-y-4">
            <h1 className="text-lg font-bold text-marinho-900">Criar nova senha</h1>
            <Campo rotulo="Nova senha" type="password" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} ajuda="Mínimo de 8 caracteres, com letras e números." />
            <Campo rotulo="Repita a senha" type="password" autoComplete="new-password" value={confirma} onChange={(e) => setConfirma(e.target.value)} />
            {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{erro}</p>}
            <Botao type="submit" className="w-full" carregando={enviando} disabled={!senha || !confirma}>Salvar senha</Botao>
          </form>
        )}
      </Cartao>
    </div>
  );
};

export default RedefinirSenha;
