import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { InclusiSpinner } from "../components/feedback/InclusiSpinner";
import { useAuth } from "../hooks/useAuth";
import {
  CompanyApiService,
  type CompanyResponse,
  type CompanyUserSummary,
} from "../services/api/companyService";
import {
  BriefcaseIcon,
  CheckCircle,
  PinIcon,
  ShareIcon,
} from "../components/ui/Icons";

export const CompanyDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();

  const [company, setCompany] = useState<CompanyResponse | null>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [employees, setEmployees] = useState<CompanyUserSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sharedFeedback, setSharedFeedback] = useState(false);

  const companyIdNum = id ? parseInt(id, 10) : undefined;
  const canonicalUrl = companyIdNum
    ? `${window.location.origin}/empresas/${companyIdNum}`
    : window.location.href;

  useEffect(() => {
    if (!companyIdNum || Number.isNaN(companyIdNum)) {
      setErrorMessage("Identificador de empresa inválido.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    const fetchCompanyData = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const [companyData, jobsData, employeesData] = await Promise.all([
          CompanyApiService.getById(companyIdNum),
          CompanyApiService.getCompanyJobs(companyIdNum).catch(() => []),
          CompanyApiService.getEmployees(companyIdNum).catch(() => []),
        ]);

        if (isMounted) {
          setCompany(companyData);
          setJobs(jobsData);
          setEmployees(employeesData.length > 0 ? employeesData : companyData.employees || []);
        }
      } catch (err: unknown) {
        if (isMounted) {
          const msg =
            err instanceof Error ? err.message : "Não foi possível carregar os dados desta empresa.";
          setErrorMessage(msg);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchCompanyData();
    return () => {
      isMounted = false;
    };
  }, [companyIdNum]);

  const handleShare = () => {
    setSharedFeedback(true);
    navigator.clipboard?.writeText(canonicalUrl);
    setTimeout(() => setSharedFeedback(false), 2000);
  };

  const isUserMember =
    authUser?.companyId === companyIdNum ||
    employees.some((e) => e.id === authUser?.id || e.email === authUser?.email);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader />
      <PageBanner
        crumbs={["Início", "Empresas", company?.name || "Empresa Parceira"]}
        title={company?.name || "Perfil Corporativo"}
        subtitle="Conheça a organização parceira, suas iniciativas de inclusão, oportunidades abertas e equipe de talentos."
      />

      <main className="flex-1 mx-auto w-full max-w-5xl px-6 py-8 space-y-6">
        {/* Botão de Retorno */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/empresas")}
            className="text-xs font-bold text-brand-blue hover:underline cursor-pointer flex items-center gap-1"
          >
            ← Voltar para Todas as Empresas Parceiras
          </button>

          {isUserMember && (
            <button
              type="button"
              onClick={() => navigate("/empresa")}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-brand-sky text-brand-blue hover:bg-brand-blue hover:text-white transition-colors cursor-pointer"
            >
              Gerenciar Minha Empresa →
            </button>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="py-20 flex flex-col items-center justify-center bg-white rounded-2xl border border-line">
            <InclusiSpinner size="lg" label="Carregando perfil corporativo..." showText />
          </div>
        )}

        {/* Erro */}
        {!isLoading && errorMessage && (
          <div className="p-10 bg-white rounded-2xl border border-line text-center space-y-3">
            <p className="text-base font-bold text-red-600">{errorMessage}</p>
            <p className="text-xs text-muted">A empresa solicitada pode não existir ou não estar acessível.</p>
            <button
              type="button"
              onClick={() => navigate("/empresas")}
              className="px-4 py-2 rounded-lg bg-brand-blue text-white text-xs font-bold hover:bg-brand-navy cursor-pointer transition-colors"
            >
              Ver Todas as Empresas
            </button>
          </div>
        )}

        {/* Detalhes da Empresa */}
        {!isLoading && !errorMessage && company && (
          <>
            {/* Banner de URL Canônica */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-brand-sky/25 border border-brand-blue/20 rounded-2xl">
              <div className="space-y-0.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-teal">
                  Link Canônico Desta Organização
                </p>
                <p className="text-xs text-brand-navy font-mono break-all font-semibold">{canonicalUrl}</p>
              </div>
              <button
                type="button"
                onClick={handleShare}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ShareIcon className="w-3.5 h-3.5" />
                <span>{sharedFeedback ? "Link Copiado! ✓" : "Copiar Link da Empresa"}</span>
              </button>
            </div>

            {/* Cabeçalho da Empresa */}
            <div className="bg-white rounded-2xl border border-line p-7 shadow-xs">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-brand-navy via-brand-blue to-brand-teal text-white font-black text-3xl flex items-center justify-center border-4 border-brand-mint shrink-0 shadow-sm">
                  {company.name.slice(0, 2).toUpperCase()}
                </div>

                <div className="flex-1 text-center md:text-left space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-center md:justify-start gap-2">
                        <h2 className="text-2xl font-extrabold text-brand-navy">{company.name}</h2>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                          <CheckCircle className="w-3.5 h-3.5" /> Verificada
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-brand-teal mt-0.5">{company.email}</p>
                    </div>

                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={handleShare}
                        className="px-3.5 py-2 rounded-lg border border-line hover:bg-surface text-xs font-semibold text-ink flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ShareIcon className="w-4 h-4 text-brand-blue" />
                        <span>{sharedFeedback ? "Copiado!" : "Compartilhar Empresa"}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-muted pt-1">
                    <span className="flex items-center gap-1">
                      <PinIcon className="w-3.5 h-3.5 text-brand-blue" /> Rede Parceira InclusiLink
                    </span>
                    <span>•</span>
                    <span>CNPJ: {company.cnpj || "Não cadastrado"}</span>
                  </div>

                  {/* Estatísticas */}
                  <div className="grid grid-cols-3 gap-3 pt-4 border-t border-line mt-4 text-center">
                    <div className="p-3 bg-surface rounded-xl">
                      <p className="text-xl font-extrabold text-brand-navy">{jobs.length}</p>
                      <p className="text-xs text-muted font-medium">Vagas Abertas</p>
                    </div>
                    <div className="p-3 bg-surface rounded-xl">
                      <p className="text-xl font-extrabold text-brand-teal">
                        {employees.length || company.totalEmployees || 1}
                      </p>
                      <p className="text-xs text-muted font-medium">Equipe de Recrutamento</p>
                    </div>
                    <div className="p-3 bg-surface rounded-xl">
                      <p className="text-xl font-extrabold text-brand-blue">100%</p>
                      <p className="text-xs text-muted font-medium">Foco em PCD</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SEÇÃO 1: Vagas Abertas pela Empresa */}
            <div className="bg-white rounded-2xl border border-line p-7 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-brand-navy">
                    Oportunidades em Aberto em {company.name}
                  </h3>
                  <p className="text-xs text-muted">
                    Vagas afirmativas com adaptações e tecnologias assistivas garantidas.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-brand-sky text-brand-blue text-xs font-bold">
                  {jobs.length} oportunidade(s)
                </span>
              </div>

              {jobs.length === 0 ? (
                <div className="p-10 text-center bg-surface rounded-xl border border-line space-y-2">
                  <BriefcaseIcon className="w-8 h-8 text-muted mx-auto" />
                  <p className="text-sm font-bold text-ink">Nenhuma vaga aberta no momento</p>
                  <p className="text-xs text-muted">
                    Esta empresa parceira ainda não possui vagas públicas ativas. Retorne em breve!
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4 pt-2">
                  {jobs.map((job) => (
                    <div
                      key={job.id}
                      className="p-5 rounded-xl border border-line bg-surface hover:bg-white hover:border-brand-teal/40 transition-all flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-md bg-brand-sky text-brand-blue text-[11px] font-bold">
                            {job.workModel || "Home Office"}
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                            {job.salaryRange || "A combinar"}
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-brand-navy">{job.name}</h4>
                        <p className="text-xs text-ink line-clamp-2">{job.fullDescription}</p>

                        {job.accessibilityBadges && job.accessibilityBadges.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {job.accessibilityBadges.slice(0, 3).map((badge: string, idx: number) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-full bg-white border border-line text-[10px] font-medium text-muted"
                              >
                                {badge}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate(`/vagas/${job.id}`)}
                        className="w-full py-2 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold transition-colors cursor-pointer text-center"
                      >
                        Ver Detalhes & Candidatar-se →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* SEÇÃO 2: Equipe de Recrutamento & Diversidade */}
            <div className="bg-white rounded-2xl border border-line p-7 shadow-xs space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-brand-navy">
                  Equipe de Talentos & Diversidade
                </h3>
                <p className="text-xs text-muted">
                  Profissionais desta empresa cadastrados no InclusiLink. Clique para ver o perfil público.
                </p>
              </div>

              {employees.length === 0 ? (
                <div className="p-8 text-center bg-surface rounded-xl border border-line">
                  <p className="text-xs text-muted">Nenhum membro da equipe associado publicamente.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {employees.map((emp) => {
                    const initials = (emp.username || "E").slice(0, 2).toUpperCase();
                    return (
                      <div
                        key={emp.id}
                        className="p-3 rounded-xl border border-line bg-surface hover:bg-white hover:border-brand-teal/40 transition-all flex flex-col justify-between space-y-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-brand-navy text-white font-bold text-xs flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-brand-navy truncate">{emp.username}</p>
                            <p className="text-[11px] text-muted truncate">{emp.email}</p>
                            <span className="inline-block mt-0.5 px-2 py-0.2 rounded-full text-[10px] font-semibold bg-brand-sky text-brand-blue">
                              {emp.role === "ROLE_COMPANY" ? "Recrutador / Gestor" : "Colaborador"}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            navigate(`/perfil/${emp.id}`);
                            window.scrollTo({ top: 0 });
                          }}
                          className="w-full py-1.5 rounded-lg border border-line hover:bg-brand-blue hover:text-white hover:border-brand-blue text-[11px] font-bold text-ink text-center transition-colors cursor-pointer"
                        >
                          Ver Perfil Público →
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <SimpleFooter />
    </div>
  );
};

export default CompanyDetailsPage;
