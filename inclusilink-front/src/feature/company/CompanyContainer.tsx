import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { CompanyApiService, type CompanyResponse, type CompanyUserSummary } from "../../services/api/companyService";
import { JobApiService } from "../../services/api/jobService";
import { CompanyDataClass } from "../../domain/models/CompanyDataClass";
import { ValidationErrorHandler } from "../../domain/validation/ValidationErrorHandler";
import { InclusiSpinner } from "../../components/feedback/InclusiSpinner";
import { EditJobModal } from "../../components/company/EditJobModal";
import { CreateJobModal } from "../../components/company/CreateJobModal";
import { JobCandidatesModal } from "../../components/company/JobCandidatesModal";
import {
  BriefcaseIcon,
  CheckCircle,
  PinIcon,
} from "../../components/ui/Icons";

export interface CompanyJobDetail {
  id: number;
  name?: string;
  title?: string;
  type?: string;
  disabilityType?: string;
  workModel?: string;
  salaryRange?: string;
  location?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  fullDescription?: string;
  requirements?: string[];
  benefits?: string[];
  accessibilityBadges?: string[];
  applicationCount?: number;
}

export const CompanyContainer: React.FC = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  // Estados de dados corporativos
  const [company, setCompany] = useState<CompanyResponse | null>(null);
  const [employees, setEmployees] = useState<CompanyUserSummary[]>([]);
  const [companyJobs, setCompanyJobs] = useState<CompanyJobDetail[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<"vagas" | "equipe">("vagas");
  const [resolvedCompanyId, setResolvedCompanyId] = useState<number | null>(user?.companyId || null);

  // Estados dos modais de gestão de vagas
  const [selectedJobForEdit, setSelectedJobForEdit] = useState<CompanyJobDetail | null>(null);
  const [selectedJobForCandidates, setSelectedJobForCandidates] = useState<{ id: number; title: string } | null>(null);
  const [isCreateJobModalOpen, setIsCreateJobModalOpen] = useState<boolean>(false);
  const [jobFeedback, setJobFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [deletingJobId, setDeletingJobId] = useState<number | null>(null);

  // Estados do formulário de criação de empresa
  const [companyName, setCompanyName] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [companyCnpj, setCompanyCnpj] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Estados de convite de colaborador
  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);
  const [inviteFeedback, setInviteFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const companyId = resolvedCompanyId || user?.companyId;

  const reloadJobs = useCallback(async (id: number) => {
    try {
      const jobsData = await CompanyApiService.getCompanyJobs(id);
      setCompanyJobs(jobsData);
    } catch (err) {
      console.error("Erro ao recarregar vagas da empresa:", err);
    }
  }, []);

  const loadCompanyData = useCallback(async (id: number) => {
    setIsLoading(true);
    try {
      const [compData, empData, jobsData] = await Promise.all([
        CompanyApiService.getById(id),
        CompanyApiService.getEmployees(id).catch(() => []),
        CompanyApiService.getCompanyJobs(id).catch(() => []),
      ]);
      setCompany(compData);
      setEmployees(empData);
      setCompanyJobs(jobsData);
    } catch (err: unknown) {
      console.error("Erro ao carregar dados da empresa:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleDeleteJob = async (jobId: number, jobTitle: string) => {
    if (!companyId) return;
    if (
      !window.confirm(
        `Tem certeza que deseja encerrar/excluir a vaga "${jobTitle}"? Todas as candidaturas associadas serão removidas.`
      )
    ) {
      return;
    }

    setDeletingJobId(jobId);
    setJobFeedback(null);
    try {
      await JobApiService.delete(jobId);
      setJobFeedback({
        type: "success",
        message: `Vaga "${jobTitle}" excluída com sucesso do sistema.`,
      });
      await reloadJobs(companyId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao excluir vaga.";
      setJobFeedback({
        type: "error",
        message: msg,
      });
    } finally {
      setDeletingJobId(null);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const resolveAndLoad = async () => {
      let targetId = user?.companyId || null;

      if (!targetId && (user?.role === "ROLE_COMPANY" || user?.role === "empresa")) {
        try {
          const all = await CompanyApiService.getAll();
          const found = all.find(
            (c) =>
              c.email?.toLowerCase() === user?.email?.toLowerCase() ||
              c.employees?.some(
                (e) =>
                  e.id === user?.id ||
                  e.email?.toLowerCase() === user?.email?.toLowerCase()
              )
          );
          if (found?.id) {
            targetId = found.id;
          }
        } catch {
          // fallback silencioso
        }
      }

      if (!isMounted) return;

      if (targetId) {
        setResolvedCompanyId(targetId);
        await loadCompanyData(targetId);
      } else {
        setIsLoading(false);
      }
    };

    resolveAndLoad();

    return () => {
      isMounted = false;
    };
  }, [user?.companyId, user?.role, user?.email, user?.id, loadCompanyData]);

  // Handler para criação de nova empresa via CompanyDataClass com validação
  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    let companyData: CompanyDataClass;
    try {
      companyData = new CompanyDataClass({
        name: companyName,
        email: companyEmail,
        cnpj: companyCnpj,
      });
    } catch (err) {
      const msg = ValidationErrorHandler.handle(err).message;
      setFormError(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await CompanyApiService.create(companyData);
      setFormSuccess(`Empresa "${created.name}" cadastrada com sucesso! Você agora é o gestor corporativo.`);
      await refreshUser();
      if (created.id) {
        await loadCompanyData(created.id);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao registrar empresa. Verifique os dados e o CNPJ informado.";
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler para vincular outra conta de usuário à empresa
  const handleAddCollaborator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId || !inviteEmail.trim()) return;

    setIsInviting(true);
    setInviteFeedback(null);

    try {
      await CompanyApiService.linkUserByEmail(companyId, inviteEmail.trim());
      setInviteFeedback({
        type: "success",
        message: `Colaborador com e-mail "${inviteEmail}" vinculado com sucesso à equipe corporativa!`,
      });
      setInviteEmail("");
      // Recarrega equipe
      const updatedEmps = await CompanyApiService.getEmployees(companyId);
      setEmployees(updatedEmps);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Não foi possível vincular o usuário. Verifique se o e-mail está cadastrado no sistema.";
      setInviteFeedback({
        type: "error",
        message: msg,
      });
    } finally {
      setIsInviting(false);
    }
  };

  // Handler para desvincular colaborador
  const handleUnlinkCollaborator = async (targetUserId: number, targetName: string) => {
    if (!companyId) return;
    if (!window.confirm(`Tem certeza que deseja remover ${targetName} da equipe da empresa?`)) {
      return;
    }

    try {
      await CompanyApiService.unlinkUser(companyId, targetUserId);
      setInviteFeedback({
        type: "success",
        message: `Colaborador ${targetName} foi desvinculado da empresa.`,
      });
      const updatedEmps = await CompanyApiService.getEmployees(companyId);
      setEmployees(updatedEmps);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao desvincular colaborador.";
      setInviteFeedback({
        type: "error",
        message: msg,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center bg-white rounded-2xl border border-line">
        <InclusiSpinner size="lg" label="Carregando dados da empresa..." showText />
      </div>
    );
  }

  // CENÁRIO 1: O usuário NÃO possui empresa cadastrada (Guia e Registro exclusivo para candidatos ou nova organização)
  if (!company) {
    return (
      <div className="space-y-8">
        {/* Banner Explicativo / Guia */}
        <div className="bg-white rounded-2xl border border-line p-8 shadow-xs">
          <div className="max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-brand-sky text-brand-blue text-xs font-bold uppercase tracking-wider mb-3">
              Área Corporativa Exclusiva Web
            </span>
            <h2 className="text-2xl font-extrabold text-brand-navy mb-2">
              Cadastre sua Empresa no InclusiLink
            </h2>
            <p className="text-sm text-ink leading-relaxed">
              Crie a presença da sua organização na plataforma inclusiva. Como empresa parceira, você poderá
              divulgar vagas afirmativas com geolocalização e raio de distância GPS, acompanhar candidaturas e
              <strong> convidar outros colaboradores da sua equipe de RH</strong> para gerenciarem as vagas juntos.
            </p>
          </div>

          {/* Vantagens */}
          <div className="grid sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-line">
            <div className="p-4 bg-surface rounded-xl">
              <p className="text-sm font-bold text-brand-navy flex items-center gap-1.5 mb-1">
                <CheckCircle className="w-4 h-4 text-emerald-600" /> Equipe Unificada
              </p>
              <p className="text-xs text-muted">
                Adicione quantos colaboradores quiser usando o e-mail de cada conta.
              </p>
            </div>
            <div className="p-4 bg-surface rounded-xl">
              <p className="text-sm font-bold text-brand-navy flex items-center gap-1.5 mb-1">
                <BriefcaseIcon className="w-4 h-4 text-brand-blue" /> Vagas Afirmativas
              </p>
              <p className="text-xs text-muted">
                Publique oportunidades de emprego com badges de acessibilidade física e digital.
              </p>
            </div>
            <div className="p-4 bg-surface rounded-xl">
              <p className="text-sm font-bold text-brand-navy flex items-center gap-1.5 mb-1">
                <PinIcon className="w-4 h-4 text-brand-teal" /> Raio de Proximidade
              </p>
              <p className="text-xs text-muted">
                Cálculo automático de distância via GPS para facilitar a locomoção do candidato.
              </p>
            </div>
          </div>
        </div>

        {/* Formulário de Registro da Empresa */}
        <div className="bg-white rounded-2xl border border-line p-8 shadow-xs max-w-xl mx-auto">
          <h3 className="text-lg font-bold text-brand-navy mb-1">Formulário de Cadastro Corporativo</h3>
          <p className="text-xs text-muted mb-6">
            Preencha os dados oficiais da sua empresa. Os dados são validados em tempo real.
          </p>

          {formError && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-medium">
              {formError}
            </div>
          )}

          {formSuccess && (
            <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-medium">
              {formSuccess}
            </div>
          )}

          <form onSubmit={handleCreateCompany} className="space-y-4">
            <div>
              <label htmlFor="companyName" className="block text-xs font-bold text-brand-navy uppercase mb-1">
                Nome da Empresa / Razão Social *
              </label>
              <input
                id="companyName"
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ex: InovaTech Soluções Inclusivas"
                className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue"
              />
            </div>

            <div>
              <label htmlFor="companyEmail" className="block text-xs font-bold text-brand-navy uppercase mb-1">
                E-mail Corporativo *
              </label>
              <input
                id="companyEmail"
                type="email"
                required
                value={companyEmail}
                onChange={(e) => setCompanyEmail(e.target.value)}
                placeholder="contato@empresa.com.br"
                className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue"
              />
            </div>

            <div>
              <label htmlFor="companyCnpj" className="block text-xs font-bold text-brand-navy uppercase mb-1">
                CNPJ (14 dígitos) *
              </label>
              <input
                id="companyCnpj"
                type="text"
                required
                value={companyCnpj}
                onChange={(e) => setCompanyCnpj(e.target.value)}
                placeholder="12.345.678/0001-90 ou 14 dígitos"
                className="w-full px-3.5 py-2.5 rounded-lg border border-line text-sm focus:outline-none focus:border-brand-blue"
              />
              <p className="text-[11px] text-muted mt-1">
                Validado com o cálculo matemático oficial de dígitos verificadores.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3 rounded-xl bg-brand-blue hover:bg-brand-navy text-white text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <InclusiSpinner size="sm" />
                  <span>Cadastrando empresa...</span>
                </>
              ) : (
                <span>Registrar Minha Empresa</span>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // CENÁRIO 2: O usuário já possui empresa (Painel de Gestão e Equipe)
  return (
    <div className="space-y-8">
      {/* Card Cabeçalho da Empresa */}
      <div className="bg-white rounded-2xl border border-line p-7 shadow-xs">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-brand-sky text-brand-blue flex items-center justify-center text-xl font-extrabold border-2 border-brand-mint shrink-0">
              {company.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-2xl font-extrabold text-brand-navy">{company.name}</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Empresa Verificada
                </span>
              </div>
              <p className="text-xs text-muted mt-1">
                CNPJ: <span className="font-mono font-medium text-ink">{company.cnpj}</span> • E-mail:{" "}
                <span className="text-ink">{company.email}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(`/empresas/${company.id}`)}
              className="px-3.5 py-2.5 rounded-xl border border-line bg-surface hover:bg-slate-100 text-brand-navy hover:text-brand-blue text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>Ver Perfil Público ↗</span>
            </button>
            <button
              type="button"
              onClick={() => setIsCreateJobModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 shadow-xs"
            >
              <BriefcaseIcon className="w-4 h-4" />
              <span>+ Divulgar Nova Vaga</span>
            </button>
          </div>
        </div>

        {/* Métricas rápidas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6 border-t border-line mt-6 text-center">
          <div className="p-3 bg-surface rounded-xl">
            <p className="text-xl font-extrabold text-brand-teal">{companyJobs.length}</p>
            <p className="text-xs text-muted font-medium">Vagas Publicadas</p>
          </div>
          <div className="p-3 bg-surface rounded-xl">
            <p className="text-xl font-extrabold text-brand-navy">{employees.length}</p>
            <p className="text-xs text-muted font-medium">Colaboradores na Equipe</p>
          </div>
          <div className="p-3 bg-surface rounded-xl">
            <p className="text-xl font-extrabold text-brand-blue">Ativa</p>
            <p className="text-xs text-muted font-medium">Situação Cadastral</p>
          </div>
          <div className="p-3 bg-surface rounded-xl">
            <p className="text-xl font-extrabold text-emerald-600">100%</p>
            <p className="text-xs text-muted font-medium">Foco em Acessibilidade</p>
          </div>
        </div>
      </div>

      {/* Navegação por Abas: Vagas da Empresa (Padrão) vs Equipe */}
      <div className="flex items-center gap-3 border-b border-line pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("vagas")}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "vagas"
              ? "bg-brand-blue text-white shadow-xs"
              : "bg-white hover:bg-surface text-ink border border-line"
          }`}
        >
          <BriefcaseIcon className="w-4 h-4" />
          <span>Vagas da Empresa</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
              activeTab === "vagas"
                ? "bg-white/20 text-white"
                : "bg-surface text-brand-navy border border-line"
            }`}
          >
            {companyJobs.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("equipe")}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "equipe"
              ? "bg-brand-blue text-white shadow-xs"
              : "bg-white hover:bg-surface text-ink border border-line"
          }`}
        >
          <span>👥 Equipe & Colaboradores</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
              activeTab === "equipe"
                ? "bg-white/20 text-white"
                : "bg-surface text-brand-navy border border-line"
            }`}
          >
            {employees.length}
          </span>
        </button>
      </div>

      {/* ABA 1: VAGAS DA EMPRESA (Principal e Aberta por Padrão) */}
      {activeTab === "vagas" && (
        <div className="bg-white rounded-2xl border border-line p-7 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-brand-navy">Vagas Abertas pela {company.name}</h3>
              <p className="text-xs text-muted">
                Acompanhe o status das oportunidades, gerencie requisitos, exclua vagas ou avalie candidatos inscritos.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateJobModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <BriefcaseIcon className="w-4 h-4" />
              <span>+ Publicar Nova Vaga</span>
            </button>
          </div>

          {/* Feedback de ações nas vagas */}
          {jobFeedback && (
            <div
              className={`p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
                jobFeedback.type === "success"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                  : "bg-red-50 border border-red-200 text-red-700"
              }`}
            >
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{jobFeedback.message}</span>
            </div>
          )}

          {companyJobs.length === 0 ? (
            <div className="p-8 text-center bg-surface rounded-xl border border-line">
              <p className="text-sm text-ink font-semibold">Nenhuma vaga divulgada ainda por esta empresa.</p>
              <p className="text-xs text-muted mt-1">
                Comece agora mesmo a divulgar vagas afirmativas acessíveis para nossa comunidade!
              </p>
              <button
                type="button"
                onClick={() => setIsCreateJobModalOpen(true)}
                className="mt-4 px-4 py-2 rounded-lg bg-brand-blue text-white text-xs font-bold hover:bg-brand-navy transition-colors cursor-pointer"
              >
                Publicar Primeira Vaga
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {companyJobs.map((job) => {
                const jobTitle = job.name || job.title || "Vaga Inclusiva";
                const isDeleting = deletingJobId === job.id;
                const appCount = typeof job.applicationCount === "number" ? job.applicationCount : 0;

                return (
                  <div
                    key={job.id}
                    className="p-5 rounded-2xl border border-line bg-surface/40 hover:bg-white transition-all space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-md bg-brand-sky text-brand-blue text-[11px] font-bold uppercase">
                            {job.workModel || "Presencial"}
                          </span>
                          {job.type && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                              {job.type}
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                            {job.salaryRange || "A combinar"}
                          </span>
                        </div>

                        <h4 className="text-base font-extrabold text-brand-navy hover:text-brand-blue transition-colors">
                          {jobTitle}
                        </h4>

                        <p className="text-xs text-muted flex items-center gap-1">
                          <PinIcon className="w-3.5 h-3.5 text-brand-teal shrink-0" />
                          <span>{job.address || job.location || "Local não informado"}</span>
                        </p>

                        {job.disabilityType && (
                          <p className="text-xs text-ink/80 pt-1">
                            <strong>Foco de inclusão:</strong> {job.disabilityType}
                          </p>
                        )}

                        {/* Badges de acessibilidade */}
                        {Array.isArray(job.accessibilityBadges) && job.accessibilityBadges.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap pt-1">
                            {job.accessibilityBadges.map((badge, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md bg-white border border-line text-[10px] font-medium text-ink"
                              >
                                ✓ {badge}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Lado direito: status de candidatos e ações */}
                      <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedJobForCandidates({
                              id: Number(job.id),
                              title: jobTitle,
                            })
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                            appCount > 0
                              ? "bg-brand-sky text-brand-blue hover:bg-brand-blue hover:text-white"
                              : "bg-surface text-muted hover:text-ink border border-line"
                          }`}
                          title="Ver e triar candidatos desta vaga"
                        >
                          <span>👥 {appCount} Candidato{appCount === 1 ? "" : "s"}</span>
                          {appCount > 0 && (
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          )}
                        </button>

                        <a
                          href={`/vagas/${job.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-semibold text-muted hover:text-brand-blue hover:underline cursor-pointer"
                        >
                          Ver página pública ↗
                        </a>
                      </div>
                    </div>

                    {/* Barra de Ações Rápidas: Editar, Ver Candidatos e Excluir */}
                    <div className="pt-3 border-t border-line flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedJobForCandidates({
                              id: Number(job.id),
                              title: jobTitle,
                            })
                          }
                          className="px-3 py-1.5 rounded-lg bg-brand-blue text-white hover:bg-brand-navy text-xs font-bold transition-colors cursor-pointer"
                        >
                          Ver Candidatos ({appCount})
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedJobForEdit(job)}
                          className="px-3 py-1.5 rounded-lg border border-line bg-white hover:bg-surface text-xs font-bold text-ink transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <span>✎ Editar Vaga</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDeleteJob(Number(job.id), jobTitle)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-red-600 hover:text-red-800 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                      >
                        {isDeleting ? "Excluindo..." : "🗑 Excluir Vaga"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ABA 2: EQUIPE DE RECRUTADORES & COLABORADORES */}
      {activeTab === "equipe" && (
        <div className="bg-white rounded-2xl border border-line p-7 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-brand-navy">Equipe de Recrutadores & Colaboradores</h3>
              <p className="text-xs text-muted">
                Adicione contas de outros usuários para participarem da gestão da empresa e publicação de vagas.
              </p>
            </div>
            <span className="text-xs font-bold text-brand-teal px-3 py-1 bg-brand-sky rounded-full">
              {employees.length} {employees.length === 1 ? "membro" : "membros"}
            </span>
          </div>

          {/* Formulário para Adicionar Outra Conta via E-mail */}
          <div className="p-4 bg-surface rounded-xl border border-line">
            <h4 className="text-xs font-bold text-brand-navy uppercase mb-2">Vincular Nova Conta de Colaborador</h4>
            {inviteFeedback && (
              <div
                className={`mb-3 p-3 rounded-lg text-xs font-medium ${
                  inviteFeedback.type === "success"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                    : "bg-red-50 border border-red-200 text-red-700"
                }`}
              >
                {inviteFeedback.message}
              </div>
            )}

            <form onSubmit={handleAddCollaborator} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Digite o e-mail da conta do usuário (ex: maria@exemplo.com)"
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-white border border-line text-sm focus:outline-none focus:border-brand-blue"
              />
              <button
                type="submit"
                disabled={isInviting}
                className="px-5 py-2.5 rounded-lg bg-brand-teal hover:bg-teal-700 text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
              >
                {isInviting ? (
                  <>
                    <InclusiSpinner size="sm" />
                    <span>Vinculando...</span>
                  </>
                ) : (
                  <>
                    <span>Adicionar à Empresa</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Lista de Colaboradores Vinculados */}
          <div className="divide-y divide-line">
            {employees.map((member) => {
              const isMe = member.id === user?.id;
              const initials = member.username.slice(0, 2).toUpperCase();

              return (
                <div key={member.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/perfil/${member.id}`)}
                      className="w-10 h-10 rounded-full bg-brand-sky text-brand-blue text-xs font-bold flex items-center justify-center shrink-0 hover:ring-2 hover:ring-brand-blue cursor-pointer"
                      title="Ver perfil completo deste colaborador"
                    >
                      {initials}
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/perfil/${member.id}`)}
                          className="text-sm font-bold text-ink hover:text-brand-blue hover:underline cursor-pointer truncate"
                        >
                          {member.username}
                        </button>
                        {isMe && (
                          <span className="px-1.5 py-0.5 rounded-md bg-brand-sky text-brand-blue text-[10px] font-bold">
                            Você
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted truncate">{member.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-surface text-ink text-xs font-medium">
                      {member.role === "ROLE_COMPANY" ? "Recrutador / Gestor" : "Colaborador"}
                    </span>

                    {!isMe && (
                      <button
                        type="button"
                        onClick={() => handleUnlinkCollaborator(member.id, member.username)}
                        className="px-2.5 py-1 text-xs text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg font-semibold transition-colors cursor-pointer"
                      >
                        Remover
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modais de Gestão de Vagas */}
      {selectedJobForEdit && (
        <EditJobModal
          job={selectedJobForEdit}
          isOpen={!!selectedJobForEdit}
          companyId={company.id}
          onClose={() => setSelectedJobForEdit(null)}
          onSuccess={async () => {
            setJobFeedback({
              type: "success",
              message: "Vaga atualizada com sucesso no sistema!",
            });
            await reloadJobs(company.id);
          }}
        />
      )}

      {selectedJobForCandidates && (
        <JobCandidatesModal
          jobId={selectedJobForCandidates.id}
          jobTitle={selectedJobForCandidates.title}
          isOpen={!!selectedJobForCandidates}
          onClose={() => setSelectedJobForCandidates(null)}
          onStatusChanged={async () => {
            await reloadJobs(company.id);
          }}
        />
      )}

      {isCreateJobModalOpen && (
        <CreateJobModal
          isOpen={isCreateJobModalOpen}
          companyId={company.id}
          companyName={company.name}
          onClose={() => setIsCreateJobModalOpen(false)}
          onSuccess={async () => {
            setJobFeedback({
              type: "success",
              message: "Nova vaga inclusiva publicada com sucesso!",
            });
            await reloadJobs(company.id);
          }}
        />
      )}
    </div>
  );
};
