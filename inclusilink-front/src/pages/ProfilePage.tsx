import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { ProfileContainer } from "../feature/profile/ProfileContainer";

export const ProfilePage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader />
      <PageBanner
        crumbs={["Início", "Minha conta", "Perfil"]}
        title="Perfil"
        subtitle="Seu espaço para cuidar da sua conta e dar o próximo passo na sua carreira."
      />

      <main className="flex-1 mx-auto w-full max-w-4xl px-6 py-8">
        <ProfileContainer />
      </main>

      <SimpleFooter />
    </div>
  );
};

export default ProfilePage;
