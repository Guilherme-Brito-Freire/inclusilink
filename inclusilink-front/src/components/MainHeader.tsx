import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useNavigation } from "../hooks/useNavigation";
import { useAuth } from "../hooks/useAuth";
import { useNotifications } from "../hooks/useNotifications";
import type { NavUser, Page } from "../types";
import { Logo } from "./Logo";
import {
  BellIcon,
  ChevronDown,
  ChatIcon,
  MenuIcon,
  CloseIcon,
  HomeIcon,
  UsersIcon,
  PinIcon,
  BuildingIcon,
  BriefcaseIcon,
  LogoutIcon,
} from "./ui/Icons";
import { NotificationDropdown } from "./notifications/NotificationDropdown";
import { resolveMediaUrl } from "../config/env";

export const MainHeader = ({
  go: goProp,
  user: userProp,
}: {
  go?: (p: Page) => void;
  user?: NavUser;
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { page, go: navGo } = useNavigation();
  const { user: authUser, isAuthenticated, logout } = useAuth();
  const { unreadCount: apiUnread } = useNotifications(isAuthenticated);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const go = goProp ?? navGo;

  useEffect(() => {
    setAvatarError(false);
  }, [authUser?.avatarUrl]);

  // Fecha o menu mobile quando a rota mudar
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsNotificationsOpen(false);
  }, [location.pathname]);

  // Bloqueia o scroll do body quando o menu lateral estiver aberto
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  // Fecha modais com a tecla Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        setIsNotificationsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const displayUnread = isAuthenticated ? apiUnread : 0;

  const resolvedUser: NavUser | undefined =
    userProp ??
    (isAuthenticated && authUser
      ? {
          initials: (authUser.username || "U").slice(0, 2).toUpperCase(),
          name: authUser.username,
          role: authUser.role === "ROLE_COMPANY" ? "Empresa Parceira" : "Candidato",
        }
      : undefined);

  const navItems = [
    { key: "home" as Page, label: "Início", icon: HomeIcon },
    { key: "comunidade" as Page, label: "Comunidade", icon: UsersIcon },
    { key: "explorar" as Page, label: "Explorar Vagas (GPS)", icon: PinIcon },
    { key: "empresas" as Page, label: "Empresas Parceiras", icon: BuildingIcon },
    { key: "vaga" as Page, label: "Divulgar Vaga", icon: BriefcaseIcon },
    { key: "empresa" as Page, label: "Minha Empresa", icon: BuildingIcon },
  ];

  const handleProfileClick = () => {
    setIsMobileMenuOpen(false);
    if (authUser?.id) {
      navigate(`/perfil/${authUser.id}`);
      window.scrollTo({ top: 0 });
    } else {
      go("perfil");
    }
  };

  const handleNavClick = (key: Page) => {
    setIsMobileMenuOpen(false);
    go(key);
  };

  const handleLogout = () => {
    setIsMobileMenuOpen(false);
    logout();
    navigate("/login");
  };

  return (
    <header className="bg-white border-b border-line sticky top-0 z-40 w-full">
      <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3 sm:gap-4">
        
        {/* 1. Lado esquerdo: Logo */}
        <div className="flex items-center flex-shrink-0 mr-4 xl:mr-10">
          <Logo onClick={() => handleNavClick("home")} />
        </div>

        {/* 2. Centro Desktop (Visível em telas xl e maiores) */}
        <nav className="hidden xl:flex items-center gap-5 2xl:gap-7 text-sm" aria-label="Principal">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNavClick(item.key)}
              className={`font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                page === item.key ? "text-brand-blue" : "text-ink hover:text-brand-blue"
              }`}
            >
              {item.label}
            </button>
          ))}

          {/* Botão de Notificações com Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsNotificationsOpen((prev) => !prev)}
              aria-label="Notificações"
              aria-expanded={isNotificationsOpen}
              className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ml-1 ${
                isNotificationsOpen || page === "notificacoes"
                  ? "bg-brand-sky text-brand-blue"
                  : "text-ink hover:bg-surface hover:text-brand-blue"
              }`}
            >
              <BellIcon className="w-4 h-4" />
              <span className="hidden 2xl:inline">Notificações</span>
              {displayUnread > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-brand-teal text-white text-[10px] font-bold leading-none">
                  {displayUnread}
                </span>
              )}
            </button>

            <NotificationDropdown
              isOpen={isNotificationsOpen}
              onClose={() => setIsNotificationsOpen(false)}
            />
          </div>

          {/* Botão de Mensagens / Chat */}
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => {
                navigate("/mensagens");
                window.scrollTo({ top: 0 });
              }}
              aria-label="Mensagens e Chat em tempo real"
              className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                page === "mensagens"
                  ? "bg-brand-sky text-brand-blue"
                  : "text-ink hover:bg-surface hover:text-brand-blue"
              }`}
            >
              <ChatIcon className="w-4 h-4" />
              <span className="hidden 2xl:inline">Mensagens</span>
            </button>
          )}

          {/* Divisor discreto */}
          <span className="h-6 w-px bg-line opacity-60 mx-1" />

          {/* Botões Entrar e Cadastre-se */}
          {!resolvedUser && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleNavClick("login")}
                className="font-semibold text-brand-navy hover:text-brand-blue cursor-pointer text-sm whitespace-nowrap"
              >
                Entrar
              </button>
              
              <button
                type="button"
                onClick={() => handleNavClick("cadastro")}
                className="inline-flex items-center h-10 px-4 rounded-lg bg-brand-blue hover:bg-brand-navy text-white font-semibold transition-colors cursor-pointer text-sm whitespace-nowrap"
              >
                Cadastre-se grátis
              </button>
            </div>
          )}
        </nav>

        {/* 3. Lado Direito: Ações rápidas + Perfil + Botão de Menu Hambúrguer Responsivo */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 ml-auto">
          
          {/* Notificações no Mobile/Tablet (se autenticado) */}
          {isAuthenticated && (
            <div className="xl:hidden relative">
              <button
                type="button"
                onClick={() => setIsNotificationsOpen((prev) => !prev)}
                aria-label="Abrir notificações"
                className="p-2 rounded-xl border border-line text-ink hover:bg-surface hover:text-brand-blue cursor-pointer relative"
              >
                <BellIcon className="w-5 h-5" />
                {displayUnread > 0 && (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-brand-teal text-white text-[9px] font-bold leading-none">
                    {displayUnread}
                  </span>
                )}
              </button>
              <NotificationDropdown
                isOpen={isNotificationsOpen}
                onClose={() => setIsNotificationsOpen(false)}
              />
            </div>
          )}

          {/* Atalho de Mensagens no Mobile/Tablet (se autenticado) */}
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => {
                navigate("/mensagens");
                window.scrollTo({ top: 0 });
              }}
              aria-label="Abrir mensagens"
              className="xl:hidden p-2 rounded-xl border border-line text-ink hover:bg-surface hover:text-brand-blue cursor-pointer"
            >
              <ChatIcon className="w-5 h-5" />
            </button>
          )}

          {/* Perfil do Usuário */}
          {resolvedUser ? (
            <button
              type="button"
              onClick={handleProfileClick}
              className="flex items-center gap-2 sm:gap-3 cursor-pointer p-1 rounded-xl hover:bg-surface transition-colors"
              title="Acessar meu perfil"
            >
              {authUser?.avatarUrl && !avatarError ? (
                <img
                  src={resolveMediaUrl(authUser.avatarUrl)}
                  alt={resolvedUser.name}
                  onError={() => setAvatarError(true)}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-brand-mint shrink-0 shadow-xs"
                />
              ) : (
                <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-brand-sky text-brand-blue text-xs font-bold flex items-center justify-center shrink-0 shadow-xs">
                  {resolvedUser.initials}
                </span>
              )}
              <span className="hidden md:block text-left leading-tight">
                <span className="block text-sm font-bold text-brand-navy max-w-[140px] truncate">{resolvedUser.name}</span>
                <span className="block text-[11px] text-muted max-w-[140px] truncate">{resolvedUser.role}</span>
              </span>
              <ChevronDown className="w-4 h-4 text-brand-blue hidden sm:block" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNavClick("login")}
              className="hidden sm:inline-flex xl:hidden font-semibold text-brand-blue hover:underline cursor-pointer text-sm whitespace-nowrap px-2"
            >
              Entrar
            </button>
          )}

          {/* BOTÃO DO MENU HAMBÚRGUER (Aparece quando a tela aperta / abaixo de xl) */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"}
            aria-expanded={isMobileMenuOpen}
            className="xl:hidden p-2.5 rounded-xl border border-line bg-surface hover:bg-white text-brand-navy hover:text-brand-blue hover:border-brand-blue transition-all cursor-pointer flex items-center justify-center shadow-xs"
          >
            {isMobileMenuOpen ? (
              <CloseIcon className="w-5 h-5 text-brand-navy" />
            ) : (
              <MenuIcon className="w-5 h-5 text-brand-navy" />
            )}
          </button>
        </div>

      </div>

      {/* ============================================================== */}
      {/* MENU RESPONSIVO EXPANSÍVEL (Drawer lateral e acessível)        */}
      {/* ============================================================== */}
      {isMobileMenuOpen && (
        <div className="xl:hidden fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Menu principal">
          {/* Backdrop escurecido */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-in fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Gaveta do Menu */}
          <div className="relative w-full max-w-xs sm:max-w-sm h-full bg-white shadow-2xl flex flex-col justify-between overflow-y-auto z-10 animate-in slide-in-from-right duration-200 border-l border-line">
            
            {/* Topo do Menu Mobile */}
            <div>
              <div className="p-4 border-b border-line flex items-center justify-between bg-surface/50">
                <Logo onClick={() => handleNavClick("home")} />
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Fechar menu"
                  className="p-2 rounded-xl text-ink hover:bg-white border border-line cursor-pointer"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Card de Usuário Logado no Menu */}
              {resolvedUser && (
                <div className="p-4 border-b border-line bg-brand-sky/30">
                  <div className="flex items-center gap-3">
                    {authUser?.avatarUrl && !avatarError ? (
                      <img
                        src={resolveMediaUrl(authUser.avatarUrl)}
                        alt={resolvedUser.name}
                        onError={() => setAvatarError(true)}
                        className="w-12 h-12 rounded-full object-cover border-2 border-brand-mint shrink-0 shadow-xs"
                      />
                    ) : (
                      <span className="w-12 h-12 rounded-full bg-brand-sky text-brand-blue text-sm font-extrabold flex items-center justify-center shrink-0 border-2 border-brand-mint shadow-xs">
                        {resolvedUser.initials}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-brand-navy truncate">{resolvedUser.name}</p>
                      <p className="text-xs text-muted truncate">{resolvedUser.role}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleProfileClick}
                    className="mt-3 w-full py-2 px-3 rounded-lg bg-white border border-line text-xs font-bold text-brand-blue hover:bg-brand-sky text-center transition-colors cursor-pointer shadow-2xs"
                  >
                    Ver meu perfil completo →
                  </button>
                </div>
              )}

              {/* Lista Principal de Links de Navegação */}
              <div className="p-3 space-y-1">
                <p className="px-3 py-1.5 text-[11px] font-bold text-muted uppercase tracking-wider">
                  Navegação
                </p>

                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = page === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleNavClick(item.key)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        isActive
                          ? "bg-brand-blue text-white shadow-xs"
                          : "text-ink hover:bg-surface hover:text-brand-blue"
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-brand-blue"}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}

                {/* Se autenticado, atalhos de Mensagens e Notificações na lista */}
                {isAuthenticated && (
                  <>
                    <div className="pt-3 mt-2 border-t border-line">
                      <p className="px-3 py-1.5 text-[11px] font-bold text-muted uppercase tracking-wider">
                        Comunicação
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        navigate("/mensagens");
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        page === "mensagens"
                          ? "bg-brand-blue text-white shadow-xs"
                          : "text-ink hover:bg-surface hover:text-brand-blue"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <ChatIcon className={`w-4 h-4 ${page === "mensagens" ? "text-white" : "text-brand-blue"}`} />
                        <span>Mensagens & Chat</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-sky text-brand-blue">
                        Ao vivo
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick("notificacoes")}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        page === "notificacoes"
                          ? "bg-brand-blue text-white shadow-xs"
                          : "text-ink hover:bg-surface hover:text-brand-blue"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <BellIcon className={`w-4 h-4 ${page === "notificacoes" ? "text-white" : "text-brand-blue"}`} />
                        <span>Notificações</span>
                      </div>
                      {displayUnread > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-brand-teal text-white text-[10px] font-bold">
                          {displayUnread} novas
                        </span>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Rodapé do Menu Mobile: Login / Cadastro ou Sair */}
            <div className="p-4 border-t border-line bg-surface/40 space-y-2">
              {resolvedUser ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer border border-red-200"
                >
                  <LogoutIcon className="w-4 h-4" />
                  <span>Sair da Conta</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleNavClick("login")}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-brand-navy bg-white hover:bg-surface border border-line text-center transition-colors cursor-pointer"
                  >
                    Entrar na minha conta
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick("cadastro")}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-brand-blue hover:bg-brand-navy text-center transition-colors cursor-pointer shadow-xs"
                  >
                    Cadastre-se grátis
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </header>
  );
};
