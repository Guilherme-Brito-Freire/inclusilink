import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { NotificationsContainer } from "../feature/notifications/NotificationsContainer";

export const NotificationsPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader />
      <PageBanner
        crumbs={["Início", "Minha conta", "Notificações"]}
        title="Suas Notificações"
        subtitle="Acompanhe entrevistas agendadas, vagas próximas compatíveis e interações da comunidade."
      />

      <main className="flex-1 mx-auto w-full max-w-4xl px-6 py-8">
        <NotificationsContainer />
      </main>

      <SimpleFooter />
    </div>
  );
};

export default NotificationsPage;
