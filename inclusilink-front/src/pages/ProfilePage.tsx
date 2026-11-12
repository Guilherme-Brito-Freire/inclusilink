import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { ProfileContainer } from "../feature/profile/ProfileContainer";

export const ProfilePage = () => {
  const { id } = useParams<{ id?: string }>();
  const { user: authUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Redireciona para URL canônica pública do próprio perfil quando acessado como /perfil
    if (!id && authUser?.id) {
      navigate(`/perfil/${authUser.id}`, { replace: true });
    }
  }, [id, authUser, navigate]);

  const isOther = Boolean(id && authUser?.id && String(id) !== String(authUser.id));

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader />
      <PageBanner
        crumbs={
          isOther
            ? ["Início", "Comunidade", "Membros", "Perfil de Membro"]
            : ["Início", "Minha conta", "Meu Perfil"]
        }
        title={isOther ? "Perfil da Comunidade" : "Meu Perfil"}
        subtitle={
          isOther
            ? "Conheça mais sobre este membro da rede InclusiLink, suas conexões e suas publicações."
            : "Seu espaço canônico para cuidar da sua conta, acompanhar candidaturas e compartilhar seu perfil."
        }
      />

      <main className="flex-1 mx-auto w-full max-w-4xl px-6 py-8">
        <ProfileContainer />
      </main>

      <SimpleFooter />
    </div>
  );
};

export default ProfilePage;
