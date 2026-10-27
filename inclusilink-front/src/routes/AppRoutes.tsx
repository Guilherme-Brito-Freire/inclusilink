import { Navigate, Route, Routes } from "react-router-dom";
import { PAGE_PATHS } from "../config/routes";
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

export const AppRoutes = () => (
  <Routes>
    <Route path={PAGE_PATHS.home} element={<HomePage />} />
    <Route path={PAGE_PATHS.comunidade} element={<FeedPage />} />
    <Route path="/comunidade/:id" element={<PostDetailsPage />} />
    <Route path={PAGE_PATHS.explorar} element={<ExploreJobsPage />} />
    <Route path="/vagas/:id" element={<JobDetailsPage />} />
    <Route path={PAGE_PATHS.notificacoes} element={<NotificationsPage />} />
    <Route path={PAGE_PATHS.login} element={<LoginPage />} />
    <Route path={PAGE_PATHS.cadastro} element={<SignupPage role="candidato" />} />
    <Route path={PAGE_PATHS["cadastro-empresa"]} element={<SignupPage role="empresa" />} />
    <Route path={PAGE_PATHS.perfil} element={<ProfilePage />} />
    <Route path={PAGE_PATHS.vaga} element={<JobFormPage />} />
    <Route path="*" element={<Navigate to={PAGE_PATHS.home} replace />} />
  </Routes>
);
