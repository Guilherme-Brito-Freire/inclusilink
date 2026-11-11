import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useNavigation } from "../../hooks/useNavigation";
import { CompanyApiService, type CompanyResponse, type CompanyUserSummary } from "../../services/api/companyService";
import { CompanyDataClass } from "../../domain/models/CompanyDataClass";
import { ValidationErrorHandler } from "../../domain/validation/ValidationErrorHandler";
import { InclusiSpinner } from "../../components/feedback/InclusiSpinner";
import {
  BriefcaseIcon,
  CheckCircle,
  PinIcon,
} from "../../components/ui/Icons";

export interface CompanyJobSummary {
  id: number | string;
  name?: string;
  title?: string;
  workModel?: string;
  address?: string;
  location?: string;
  salaryRange?: string;
}

export const CompanyContainer: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { go } = useNavigation();

  // Estados de dados corporativos
  const [company, setCompany] = useState<CompanyResponse | null>(null);
  const [employees, setEmployees] = useState<CompanyUserSummary[]>([]);
  const [companyJobs, setCompanyJobs] = useState<CompanyJobSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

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

  const companyId = user?.companyId;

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

  useEffect(() => {
    if (companyId) {
      loadCompanyData(companyId);
    } else {
      setIsLoading(false);
    }
  }, [companyId, loadCompanyData]);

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

  // CENÁRIO 1: O usuário NÃO possui empresa cadastrada ainda (Guia de Registro)
  if (!companyId || !company) {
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
              onClick={() => go("vaga")}
              className="px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-2"
            >
              <BriefcaseIcon className="w-4 h-4" />
              <span>Divulgar Nova Vaga</span>
            </button>
          </div>
        </div>

        {/* Métricas rápidas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6 border-t border-line mt-6 text-center">
          <div className="p-3 bg-surface rounded-xl">
            <p className="text-xl font-extrabold text-brand-navy">{employees.length}</p>
            <p className="text-xs text-muted font-medium">Colaboradores na Equipe</p>
          </div>
          <div className="p-3 bg-surface rounded-xl">
            <p className="text-xl font-extrabold text-brand-teal">{companyJobs.length}</p>
            <p className="text-xs text-muted font-medium">Vagas Publicadas</p>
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

      {/* Seção de Gestão de Equipe / Colaboradores */}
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
                    onClick={() => (window.location.href = `/perfil/${member.id}`)}
                    className="w-10 h-10 rounded-full bg-brand-sky text-brand-blue text-xs font-bold flex items-center justify-center shrink-0 hover:ring-2 hover:ring-brand-blue cursor-pointer"
                    title="Ver perfil completo deste colaborador"
                  >
                    {initials}
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => (window.location.href = `/perfil/${member.id}`)}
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

      {/* Seção de Vagas Cadastradas pela Empresa */}
      <div className="bg-white rounded-2xl border border-line p-7 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-brand-navy">Vagas Abertas pela {company.name}</h3>
          <button
            type="button"
            onClick={() => go("vaga")}
            className="text-xs font-bold text-brand-blue hover:underline cursor-pointer"
          >
            + Publicar outra vaga
          </button>
        </div>

        {companyJobs.length === 0 ? (
          <div className="p-8 text-center bg-surface rounded-xl border border-line">
            <p className="text-sm text-ink font-semibold">Nenhuma vaga divulgada ainda por esta empresa.</p>
            <p className="text-xs text-muted mt-1">
              Comece agora mesmo a divulgar vagas afirmativas acessíveis para nossa comunidade!
            </p>
            <button
              type="button"
              onClick={() => go("vaga")}
              className="mt-4 px-4 py-2 rounded-lg bg-brand-blue text-white text-xs font-bold hover:bg-brand-navy transition-colors cursor-pointer"
            >
              Publicar Primeira Vaga
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {companyJobs.map((job) => (
              <div key={job.id} className="p-4 rounded-xl border border-line bg-surface hover:bg-white transition-all">
                <p className="text-xs font-bold text-brand-blue uppercase">{job.workModel || "Presencial"}</p>
                <h4 className="text-sm font-extrabold text-brand-navy mt-1">{job.name}</h4>
                <p className="text-xs text-muted mt-0.5">{job.address || job.location || "São Paulo, SP"}</p>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-line text-xs">
                  <span className="font-semibold text-brand-teal">{job.salaryRange || "A combinar"}</span>
                  <button
                    type="button"
                    onClick={() => (window.location.href = `/vagas/${job.id}`)}
                    className="text-brand-blue font-bold hover:underline cursor-pointer"
                  >
                    Ver Detalhes →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
