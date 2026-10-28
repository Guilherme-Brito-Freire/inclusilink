import { useAppState } from "../hooks/useAppState";
import { useNavigation } from "../hooks/useNavigation";
import type { NavUser, Page } from "../types";
import { Logo } from "./Logo";
import { BellIcon, ChevronDown } from "./ui/Icons";

export const MainHeader = ({
  go: goProp,
  user,
}: {
  go?: (p: Page) => void;
  user?: NavUser;
}) => {
  const { page, go: navGo } = useNavigation();
  const { unreadNotificationsCount } = useAppState();
  const go = goProp ?? navGo;

  const navItems: Array<{ key: Page; label: string }> = [
    { key: "home", label: "Início" },
    { key: "comunidade", label: "Comunidade" },
    { key: "explorar", label: "Explorar Vagas (GPS)" },
    { key: "vaga", label: "Divulgar Vaga" },
  ];

  return (
    <header className="bg-white border-b border-line sticky top-0 z-40 w-full">
      <div className="w-full max-w-full px-8 h-20 flex items-center justify-between gap-4">
        
        {/* 1. Lado esquerdo: Logo (Adicionado mr-auto para afastar o centro) */}
        <div className="flex items-center flex-shrink-0 mr-12 lg:mr-16">
          <Logo onClick={() => go("home")} />
        </div>

        {/* 2. Centro: Links + Notificações + Entrar + Cadastre-se */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-sm" aria-label="Principal">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => go(item.key)}
              className={`font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                page === item.key ? "text-brand-blue" : "text-ink hover:text-brand-blue"
              }`}
            >
              {item.label}
            </button>
          ))}

          {/* Botão de Notificações */}
          <button
            type="button"
            onClick={() => go("notificacoes")}
            aria-label="Notificações"
            className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ml-2 ${
              page === "notificacoes"
                ? "bg-brand-sky text-brand-blue"
                : "text-ink hover:bg-surface hover:text-brand-blue"
            }`}
          >
            <BellIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Notificações</span>
            {unreadNotificationsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-brand-teal text-white text-[10px] font-bold leading-none">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* Divisor discreto */}
          <span className="hidden sm:block h-6 w-px bg-line opacity-60 mx-1" />

          {/* Botões Entrar e Cadastre-se */}
          {!user && (
            <>
              <button
                type="button"
                onClick={() => go("login")}
                className="font-semibold text-brand-navy hover:text-brand-blue cursor-pointer text-sm whitespace-nowrap"
              >
                Entrar
              </button>
              
              <button
                type="button"
                onClick={() => go("cadastro")}
                className="inline-flex items-center h-10 px-4 rounded-lg bg-brand-blue hover:bg-brand-navy text-white font-semibold transition-colors cursor-pointer text-sm whitespace-nowrap"
              >
                Cadastre-se grátis
              </button>
            </>
          )}
        </nav>

        {/* 3. Extrema direita: Apenas o Perfil isolado (com margem automática) */}
        <div className="flex items-center flex-shrink-0 ml-auto pl-6">
          {user ? (
            <button
              type="button"
              onClick={() => go("perfil")}
              className="flex items-center gap-3 cursor-pointer"
            >
              <span className="w-10 h-10 rounded-full bg-brand-sky text-brand-blue text-xs font-bold flex items-center justify-center">
                {user.initials}
              </span>
              <span className="hidden sm:block text-left leading-tight">
                <span className="block text-sm font-bold text-brand-navy">{user.name}</span>
                <span className="block text-xs text-muted">{user.role}</span>
              </span>
              <ChevronDown className="w-4 h-4 text-brand-blue" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => go("perfil")}
              className="font-semibold text-brand-blue hover:underline cursor-pointer text-sm whitespace-nowrap"
            >
              Meu Perfil
            </button>
          )}
        </div>

      </div>
    </header>
  );
};
