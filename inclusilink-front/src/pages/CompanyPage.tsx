import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { CompanyContainer } from "../feature/company/CompanyContainer";

export const CompanyPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader />
      <PageBanner
        crumbs={["Início", "Empresa", "Gestão Corporativa"]}
        title="Minha Empresa"
        subtitle="Gerencie o perfil da sua organização parceira, sua equipe de recrutadores e vagas de emprego afirmativas."
      />

      <main className="flex-1 mx-auto w-full max-w-4xl px-6 py-8">
        <CompanyContainer />
      </main>

      <SimpleFooter />
    </div>
  );
};

export default CompanyPage;
