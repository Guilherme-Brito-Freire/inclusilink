import React, { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useJobApplications } from "../../hooks/useJobApplications";
import { useNavigation } from "../../hooks/useNavigation";
import { InclusiSpinner } from "../../components/feedback/InclusiSpinner";
import {
  AccessIcon,
  BellIcon,
  BriefcaseIcon,
  CheckCircle,
  LogoutIcon,
  PinIcon,
  ShareIcon,
} from "../../components/ui/Icons";
import { IMG_AVATAR } from "../../config/images";

export const ProfileContainer: React.FC = () => {
  const { user, isLoading, logout } = useAuth();
  const { appliedJobIds } = useJobApplications();
  const { go } = useNavigation();
  const [sharedFeedback, setSharedFeedback] = useState(false);

  if (isLoading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center bg-white rounded-2xl border border-line">
        <InclusiSpinner size="lg" label="Carregando perfil do usuário..." showText />
      </div>
    );
  }

  const displayName = user?.username || "Gabriel Silva";
  const displayRole = user?.role === "ROLE_COMPANY"
    ? `Empresa • ${user?.companyName || "Parceira"}`
    : "Desenvolvedor Mobile & Web • Foco em Acessibilidade";
  const displayEmail = user?.email || "gabriel.silva@exemplo.com";

  const handleShare = () => {
    setSharedFeedback(true);
    window.setTimeout(() => setSharedFeedback(false), 2000);
  };

  const handleLogout = () => {
    logout();
    go("login");
  };

  return (
    <div className="space-y-6">
      {/* Card Principal do Perfil */}
      <div className="rounded-2xl bg-white border border-line p-7 shadow-xs">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <div className="relative">
            <img
              src={IMG_AVATAR}
              alt={`Foto de perfil de ${displayName}`}
              className="w-24 h-24 rounded-full object-cover border-4 border-brand-mint"
            />
            <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white" title="Online" />
          </div>

          <div className="flex-1 text-center md:text-left space-y-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-brand-navy">{displayName}</h2>
                <p className="text-sm font-semibold text-brand-teal">{displayRole}</p>
              </div>

              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="px-3.5 py-2 rounded-lg border border-line hover:bg-surface text-xs font-semibold text-ink flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ShareIcon className="w-4 h-4 text-brand-blue" />
                  <span>{sharedFeedback ? "Link copiado!" : "Compartilhar perfil"}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-muted pt-1">
              <span className="flex items-center gap-1">
                <PinIcon className="w-3.5 h-3.5 text-brand-blue" /> São Paulo, SP • Disponível para vagas
              </span>
              <span>•</span>
              <span>{displayEmail}</span>
            </div>

            {/* Estatísticas do Perfil */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-line mt-4 text-center">
              <div className="p-3 bg-surface rounded-xl">
                <p className="text-xl font-extrabold text-brand-navy">{appliedJobIds.length || 2}</p>
                <p className="text-xs text-muted font-medium">Candidaturas ativas</p>
              </div>
              <div className="p-3 bg-surface rounded-xl">
                <p className="text-xl font-extrabold text-brand-teal">38</p>
                <p className="text-xs text-muted font-medium">Conexões inclusivas</p>
              </div>
              <div className="p-3 bg-surface rounded-xl">
                <p className="text-xl font-extrabold text-brand-blue">12</p>
                <p className="text-xs text-muted font-medium">Publicações</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ações e Navegação do Perfil */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-line p-5 space-y-3">
          <h3 className="text-sm font-bold text-brand-navy uppercase tracking-wider">Carreira & Oportunidades</h3>

          <button
            type="button"
            onClick={() => go("explorar")}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-surface text-left transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-brand-sky flex items-center justify-center shrink-0">
              <BriefcaseIcon className="w-4 h-4 text-brand-blue" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ink">Minhas Candidaturas</p>
              <p className="text-xs text-muted">Acompanhe seus processos em andamento</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => go("explorar")}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-surface text-left transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
              <AccessIcon className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ink">Preferências de Acessibilidade</p>
              <p className="text-xs text-muted">Intérprete de Libras, tecnologias assistivas</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => go("notificacoes")}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-surface text-left transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
              <BellIcon className="w-4 h-4 text-amber-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ink">Notificações e Alertas</p>
              <p className="text-xs text-muted">Novas oportunidades e mensagens</p>
            </div>
          </button>
        </div>

        <div className="bg-white rounded-xl border border-line p-5 space-y-3">
          <h3 className="text-sm font-bold text-brand-navy uppercase tracking-wider">Conta e Sessão</h3>

          <div className="p-3 bg-surface rounded-lg space-y-1">
            <p className="text-xs text-muted font-medium">Status da Conta</p>
            <p className="text-xs font-semibold text-ink flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-600" /> Autenticado com Token Ativo
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-3 rounded-lg bg-red-50 hover:bg-red-100 text-left transition-colors cursor-pointer text-red-700 font-semibold text-sm mt-4"
          >
            <LogoutIcon className="w-4 h-4 text-red-700" />
            <span>Sair da minha conta</span>
          </button>
        </div>
      </div>
    </div>
  );
};
