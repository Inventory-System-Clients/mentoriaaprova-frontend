import { Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { AvisoProvider } from "./components/ui";
import { LayoutAluno, LayoutAdmin } from "./components/layout/Layouts";
import { Telas } from "./rotas";

const T = Telas;

const TelaCheia = () => <div className="fixed inset-x-0 top-0 h-0.5 overflow-hidden bg-transparent"><div className="h-full w-1/3 animate-barra bg-ouro-400" /></div>;

const Protegida = ({ equipe, children }) => {
  const { usuario, carregando, ehEquipe } = useAuth();
  const local = useLocation();
  if (carregando) return <TelaCheia />;
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />;
  if (equipe && !ehEquipe) return <Navigate to="/aluno" replace />;
  return children;
};

const Raiz = () => {
  const { usuario, carregando, ehEquipe } = useAuth();
  if (carregando) return <TelaCheia />;
  if (!usuario) return <Navigate to="/login" replace />;
  return <Navigate to={ehEquipe ? "/admin" : "/aluno"} replace />;
};

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <AvisoProvider>
        <Suspense fallback={<TelaCheia />}>
          <Routes>
            <Route path="/" element={<Raiz />} />
            <Route path="/login" element={<T.login />} />
            <Route path="/redefinir-senha" element={<T.redefinir />} />
            <Route path="/planos" element={<T.planosPublico />} />
            <Route path="/pagar/:codigo" element={<T.pagar />} />

            {/* Os layouts têm o próprio Suspense: menu e topo ficam na tela enquanto a aba carrega. */}
            <Route path="/aluno" element={<Protegida><LayoutAluno /></Protegida>}>
              <Route index element={<T.inicio />} />
              <Route path="mentorias" element={<T.mentorias />} />
              <Route path="mentorias/:id" element={<T.trilha />} />
              <Route path="avaliacoes/:id" element={<T.avaliacao />} />
              <Route path="aulas/:id" element={<T.aula />} />
              <Route path="aulas-gravadas" element={<T.gravadas />} />
              <Route path="desempenho" element={<T.desempenho />} />
              <Route path="conquistas" element={<T.conquistas />} />
              <Route path="perfil" element={<T.perfil />} />
              <Route path="assinatura" element={<T.assinatura />} />
            </Route>

            <Route path="/admin" element={<Protegida equipe><LayoutAdmin /></Protegida>}>
              <Route index element={<T.painel />} />
              <Route path="risco" element={<T.risco />} />
              <Route path="alunos" element={<T.alunos />} />
              <Route path="alunos/:id" element={<T.alunoDetalhe />} />
              <Route path="mentorias" element={<T.mentoriasAdmin />} />
              <Route path="mentorias/:id" element={<T.mentoriaDetalhe />} />
              <Route path="duvidas" element={<T.duvidasAdmin />} />
              <Route path="whatsapp" element={<T.whatsapp />} />
              <Route path="financeiro" element={<T.financeiro />} />
              <Route path="configuracoes" element={<T.configuracoes />} />
              <Route path="sistema-antigo" element={<T.sistemaAntigo />} />
              <Route path="auditoria" element={<T.auditoria />} />
              <Route path="reportes" element={<T.reportes />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AvisoProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
