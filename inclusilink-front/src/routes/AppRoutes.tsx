import { Navigate, Route, Routes } from "react-router-dom";
import { PAGE_PATHS } from "../config/routes";
import { ProtectedRoute } from "./ProtectedRoute";
import { ExploreJobsPage } from "../pages/ExploreJobsPage";
import { FeedPage } from "../pages/FeedPage";
import { HomePage } from "../pages/HomePage";
import { JobDetailsPage } from "../pages/JobDetailsPage";
import { JobFormPage } from "../pages/JobFormPage";
import { LoginPage } from "../pages/LoginPage";
import { NotificationsPage } from "../pages/NotificationsPage";
import { PostDetailsPage } from "../pages/PostDetailsPage";
import { ProfilePage } from "../pages/ProfilePage";
import { SignupPage } from "../pages/SignupPage";
import { CompanyPage } from "../pages/CompanyPage";
import { ExploreCompaniesPage } from "../pages/ExploreCompaniesPage";
import { CompanyDetailsPage } from "../pages/CompanyDetailsPage";
import { ChatPage } from "../pages/ChatPage";

export const AppRoutes = () => (
  <Routes>
    {/* Rotas Públicas */}
    <Route path={PAGE_PATHS.home} element={<HomePage />} />
    <Route path={PAGE_PATHS.login} element={<LoginPage />} />
    <Route path={PAGE_PATHS.cadastro} element={<SignupPage role="candidato" />} />
    <Route path={PAGE_PATHS["cadastro-empresa"]} element={<SignupPage role="empresa" />} />

    {/* Rotas Protegidas - Exigem Autenticação */}
    <Route
      path={PAGE_PATHS.comunidade}
      element={
        <ProtectedRoute>
          <FeedPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/comunidade/:id"
      element={
        <ProtectedRoute>
          <PostDetailsPage />
        </ProtectedRoute>
      }
    />
    <Route
      path={PAGE_PATHS.explorar}
      element={
        <ProtectedRoute>
          <ExploreJobsPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/vagas/:id"
      element={
        <ProtectedRoute>
          <JobDetailsPage />
        </ProtectedRoute>
      }
    />
    <Route
      path={PAGE_PATHS.notificacoes}
      element={
        <ProtectedRoute>
          <NotificationsPage />
        </ProtectedRoute>
      }
    />
    <Route
      path={PAGE_PATHS.perfil}
      element={
        <ProtectedRoute>
          <ProfilePage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/perfil/:id"
      element={
        <ProtectedRoute>
          <ProfilePage />
        </ProtectedRoute>
      }
    />
    <Route
      path={PAGE_PATHS.empresa}
      element={
        <ProtectedRoute>
          <CompanyPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/empresas"
      element={
        <ProtectedRoute>
          <ExploreCompaniesPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/empresas/:id"
      element={
        <ProtectedRoute>
          <CompanyDetailsPage />
        </ProtectedRoute>
      }
    />
    <Route
      path={PAGE_PATHS.vaga}
      element={
        <ProtectedRoute>
          <JobFormPage />
        </ProtectedRoute>
      }
    />
    <Route
      path={PAGE_PATHS.mensagens}
      element={
        <ProtectedRoute>
          <ChatPage />
        </ProtectedRoute>
      }
    />

    <Route path="*" element={<Navigate to={PAGE_PATHS.home} replace />} />
  </Routes>
);
