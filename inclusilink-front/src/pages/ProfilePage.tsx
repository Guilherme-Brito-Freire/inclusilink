import { useParams } from "react-router-dom";
import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { ProfileContainer } from "../feature/profile/ProfileContainer";

export const ProfilePage = () => {
  const { id } = useParams<{ id?: string }>();
  const isOther = Boolean(id);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader />
      <PageBanner
        crumbs={isOther ? ["Início", "Comunidade", "Perfil do Usuário"] : ["Início", "Minha conta", "Perfil"]}
        title={isOther ? "Perfil de Usuário" : "Meu Perfil"}
        subtitle={
          isOther
            ? "Conheça mais sobre este membro da comunidade InclusiLink e suas publicações."
            : "Seu espaço para cuidar da sua conta e dar o próximo passo na sua carreira."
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
