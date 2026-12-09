import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { AvisoProvider, CarregandoPagina } from "./components/ui";
import { LayoutAluno, LayoutAdmin } from "./components/layout/Layouts";

// Cada tela é um pacote separado: o aluno não baixa o código do painel admin.
const Login = lazy(() => import("./pages/publico/Login"));
const RedefinirSenha = lazy(() => import("./pages/publico/RedefinirSenha"));

const Inicio = lazy(() => import("./pages/aluno/Inicio"));
const Mentorias = lazy(() => import("./pages/aluno/Mentorias"));
const Trilha = lazy(() => import("./pages/aluno/Trilha"));
const Avaliacao = lazy(() => import("./pages/aluno/Avaliacao"));
const Aula = lazy(() => import("./pages/aluno/Aula"));
const AulasGravadas = lazy(() => import("./pages/aluno/AulasGravadas"));
const Desempenho = lazy(() => import("./pages/aluno/Desempenho"));
const Conquistas = lazy(() => import("./pages/aluno/Conquistas"));
const Perfil = lazy(() => import("./pages/aluno/Perfil"));
const Assinatura = lazy(() => import("./pages/aluno/Assinatura"));

const Painel = lazy(() => import("./pages/admin/Painel"));
const Risco = lazy(() => import("./pages/admin/Risco"));
const Alunos = lazy(() => import("./pages/admin/Alunos"));
const AlunoDetalhe = lazy(() => import("./pages/admin/AlunoDetalhe"));
const MentoriasAdmin = lazy(() => import("./pages/admin/Mentorias"));
const Financeiro = lazy(() => import("./pages/admin/Financeiro"));
const Configuracoes = lazy(() => import("./pages/admin/Configuracoes"));
const SistemaAntigo = lazy(() => import("./pages/admin/SistemaAntigo"));
const Auditoria = lazy(() => import("./pages/admin/Auditoria"));
const Reportes = lazy(() => import("./pages/admin/Reportes"));

const Protegida = ({ equipe, children }) => {
  const { usuario, carregando, ehEquipe } = useAuth();
  const local = useLocation();
  if (carregando) return <div className="p-8"><CarregandoPagina /></div>;
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />;
  if (equipe && !ehEquipe) return <Navigate to="/aluno" replace />;
  return children;
};

const Raiz = () => {
  const { usuario, carregando, ehEquipe } = useAuth();
  if (carregando) return null;
  if (!usuario) return <Navigate to="/login" replace />;
  return <Navigate to={ehEquipe ? "/admin" : "/aluno"} replace />;
};

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <AvisoProvider>
        <Suspense fallback={<div className="p-8"><CarregandoPagina /></div>}>
          <Routes>
            <Route path="/" element={<Raiz />} />
            <Route path="/login" element={<Login />} />
            <Route path="/redefinir-senha" element={<RedefinirSenha />} />

            <Route path="/aluno" element={<Protegida><LayoutAluno /></Protegida>}>
              <Route index element={<Inicio />} />
              <Route path="mentorias" element={<Mentorias />} />
              <Route path="mentorias/:id" element={<Trilha />} />
              <Route path="avaliacoes/:id" element={<Avaliacao />} />
              <Route path="aulas/:id" element={<Aula />} />
              <Route path="aulas-gravadas" element={<AulasGravadas />} />
              <Route path="desempenho" element={<Desempenho />} />
              <Route path="conquistas" element={<Conquistas />} />
              <Route path="perfil" element={<Perfil />} />
              <Route path="assinatura" element={<Assinatura />} />
            </Route>

            <Route path="/admin" element={<Protegida equipe><LayoutAdmin /></Protegida>}>
              <Route index element={<Painel />} />
              <Route path="risco" element={<Risco />} />
              <Route path="alunos" element={<Alunos />} />
              <Route path="alunos/:id" element={<AlunoDetalhe />} />
              <Route path="mentorias" element={<MentoriasAdmin />} />
              <Route path="financeiro" element={<Financeiro />} />
              <Route path="configuracoes" element={<Configuracoes />} />
              <Route path="sistema-antigo" element={<SistemaAntigo />} />
              <Route path="auditoria" element={<Auditoria />} />
              <Route path="reportes" element={<Reportes />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AvisoProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
