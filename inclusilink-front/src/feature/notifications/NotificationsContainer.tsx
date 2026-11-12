import React, { useState } from "react";
import { useNotifications, NOTIFICATIONS_UPDATED_EVENT } from "../../hooks/useNotifications";
import { HttpClient } from "../../services/http/HttpClient";
import { useAuth } from "../../hooks/useAuth";
import { NotificationSkeleton } from "../../components/feedback/NotificationSkeleton";
import { InclusiSpinner } from "../../components/feedback/InclusiSpinner";
import {
  BellIcon,
  CheckCircle,
  EyeIcon,
  VideoIcon,
  BriefcaseIcon,
} from "../../components/ui/Icons";
import type { NotificationIconType, NotificationItem } from "../../types";

const renderNotificationIcon = (type: NotificationIconType) => {
  switch (type) {
    case "video":
      return <VideoIcon className="w-5 h-5 text-brand-blue" />;
    case "work":
      return <BriefcaseIcon className="w-5 h-5 text-emerald-600" />;
    case "eye":
      return <EyeIcon className="w-5 h-5 text-amber-600" />;
    case "celebration":
      return <CheckCircle className="w-5 h-5 text-brand-teal" />;
    default:
      return <BellIcon className="w-5 h-5 text-brand-blue" />;
  }
};

export const NotificationsContainer: React.FC = () => {
  const { user } = useAuth();
  const {
    notifications,
    unreadCount,
    loading,
    error,
    refetch,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const [categoryFilter, setCategoryFilter] = useState<string>("todas");
  const [isSimulating, setIsSimulating] = useState(false);

  const categories = [
    { label: "Todas", value: "todas" },
    { label: "Candidaturas", value: "candidatura" },
    { label: "Vagas", value: "vaga" },
    { label: "Empresa", value: "empresa" },
    { label: "Comunidade", value: "comunidade" },
    { label: "Sistema", value: "sistema" },
  ];

  const filtered = notifications.filter((n) => {
    if (categoryFilter === "todas") return true;
    return (n.category || "").toLowerCase().includes(categoryFilter);
  });

  const handleSimulateNotification = async () => {
    setIsSimulating(true);
    try {
      await HttpClient.getInstance().post("/notifications", {
        userId: user?.id || 1,
        title: "Atualização no Processo de Seleção",
        message: "Uma empresa parceira revisou seu perfil e você tem novas novidades sobre acessibilidade.",
        category: "Candidatura",
        iconType: "celebration",
      });
      await refetch();
      window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
    } catch (err) {
      console.error("Erro ao simular notificação:", err);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Barra de Ações de Notificações */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-line">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {categories.map((cat) => {
            const isActive = categoryFilter === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategoryFilter(cat.value)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? "bg-brand-blue text-white shadow-xs"
                    : "bg-surface hover:bg-slate-100 text-ink"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {import.meta.env.DEV && (
            <button
              type="button"
              onClick={handleSimulateNotification}
              disabled={isSimulating}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-surface hover:bg-slate-100 border border-line text-brand-navy cursor-pointer transition-colors"
              title="Gera uma notificação real no backend para teste (Modo Desenvolvedor)"
            >
              {isSimulating ? "Enviando..." : "+ Notificação de Teste (Dev)"}
            </button>
          )}

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="text-xs font-semibold text-brand-blue hover:underline cursor-pointer"
            >
              Marcar todas como lidas ({unreadCount})
            </button>
          )}

          <button
            type="button"
            onClick={() => refetch()}
            className="text-xs font-semibold text-muted hover:text-brand-blue cursor-pointer"
            title="Recarregar notificações"
          >
            ↻
          </button>

          {loading && <InclusiSpinner size="sm" />}
        </div>
      </div>

      {/* Estado de Carregamento */}
      {loading && (
        <div className="space-y-3">
          <div className="flex items-center justify-center p-6 bg-brand-sky/30 rounded-xl border border-brand-blue/10">
            <InclusiSpinner size="md" label="Carregando notificações..." showText />
          </div>
          <NotificationSkeleton />
          <NotificationSkeleton />
          <NotificationSkeleton />
        </div>
      )}

      {/* Estado de Erro */}
      {!loading && error && (
        <div className="p-6 rounded-xl bg-red-50 border border-red-200 text-center space-y-3">
          <p className="text-sm font-semibold text-red-800">{error}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Lista de Notificações */}
      {!loading && !error && (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-line">
              <p className="text-base font-bold text-ink">Nenhuma notificação por aqui</p>
              <p className="text-xs text-muted mt-1">Você está em dia com todas as suas atualizações.</p>
            </div>
          ) : (
            filtered.map((item: NotificationItem) => (
              <article
                key={item.id}
                onClick={() => markAsRead(item.id)}
                className={`rounded-xl border p-4 flex items-start gap-4 transition-all cursor-pointer ${
                  item.isUnread
                    ? "bg-brand-sky/20 border-brand-blue/30 shadow-xs"
                    : "bg-white border-line hover:border-slate-300"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    item.isUnread ? "bg-white shadow-xs" : "bg-surface"
                  }`}
                >
                  {renderNotificationIcon(item.iconType)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className={`text-sm ${item.isUnread ? "font-bold text-brand-navy" : "font-semibold text-ink"}`}>
                      {item.title}
                    </h3>
                    <span className="text-[11px] text-muted shrink-0">{item.timeAgo}</span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed">{item.message}</p>
                  <div className="flex items-center justify-between gap-2 mt-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold tracking-wide text-brand-blue uppercase bg-brand-sky px-2 py-0.5 rounded">
                        {item.category}
                      </span>
                      {item.isUnread && (
                        <span className="inline-block w-2 h-2 rounded-full bg-brand-blue" title="Não lida" />
                      )}
                    </div>

                    {item.isUnread && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(item.id);
                        }}
                        className="text-[11px] font-bold text-brand-blue hover:text-brand-navy hover:underline cursor-pointer"
                      >
                        ✓ Marcar como lida
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </section>
  );
};
