import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { JobsContainer } from "../feature/jobs/JobsContainer";

export const ExploreJobsPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader />
      <PageBanner
        crumbs={["Início", "Explorar Vagas", "Busca com GPS"]}
        title="Explorar Oportunidades Próximas"
        subtitle="Distâncias calculadas via GPS até o endereço de cada empresa e filtros de acessibilidade."
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8">
        <JobsContainer />
      </main>

      <SimpleFooter />
    </div>
  );
};

export default ExploreJobsPage;
