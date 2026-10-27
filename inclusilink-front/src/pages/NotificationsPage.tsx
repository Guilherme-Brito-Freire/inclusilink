import { useState } from "react";
import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import {
  BellIcon,
  BriefcaseIcon,
  ChatIcon,
  CheckCircle,
  EyeIcon,
  SparklesIcon,
  VideoIcon,
} from "../components/ui/Icons";
import { useAppState } from "../hooks/useAppState";
import { useNavigation } from "../hooks/useNavigation";
import type { NotificationIconType } from "../types";

const NotificationIcon = ({ type }: { type: NotificationIconType }) => {
  switch (type) {
    case "video":
      return <VideoIcon className="w-5 h-5" />;
    case "work":
      return <BriefcaseIcon className="w-5 h-5" />;
    case "comment":
      return <ChatIcon className="w-5 h-5" />;
    case "eye":
      return <EyeIcon className="w-5 h-5" />;
    default:
      return <SparklesIcon className="w-5 h-5" />;
  }
};

export const NotificationsPage = () => {
  const { go } = useNavigation();
  const {
    notifications,
    unreadNotificationsCount,
    simulateNotification,
    markAllNotificationsRead,
    toggleNotificationRead,
  } = useAppState();
  const [simulatedBanner, setSimulatedBanner] = useState(false);

  const handleSimulate = () => {
    simulateNotification();
    setSimulatedBanner(true);
    window.setTimeout(() => setSimulatedBanner(false), 2500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader go={go} user={{ initials: "GS", name: "Gabriel Silva", role: "Desenvolvedor Mobile" }} />
      <PageBanner
        crumbs={["Início", "Minha conta", "Notificações"]}
        title="Suas Notificações"
        subtitle="Acompanhe entrevistas agendadas, vagas próximas compatíveis e interações da comunidade."
      />

      <main className="flex-1 mx-auto w-full max-w-4xl px-6 py-8">
        {/* Barra de controle (igual à NotificationsPage do mobile) */}
        <div className="rounded-2xl bg-white border border-line p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-brand-navy">Central de Alertas</h2>
            {unreadNotificationsCount > 0 && (
              <span className="px-2.5 py-1 rounded-md bg-brand-teal text-white text-xs font-bold">
                {unreadNotificationsCount} novas
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSimulate}
              className="h-10 px-4 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <BellIcon className="w-4 h-4" /> Simular Notificação
            </button>
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="h-10 px-4 rounded-lg border border-brand-blue text-brand-blue hover:bg-brand-sky text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" /> Ler todas
            </button>
          </div>
        </div>

        {simulatedBanner && (
          <div className="mt-4 rounded-xl bg-brand-blue text-white px-4 py-3 text-xs font-bold flex items-center gap-2 shadow-sm">
            <SparklesIcon className="w-4 h-4 text-emerald-300" />
            <span>Nova notificação simulada recebida!</span>
          </div>
        )}

        {/* Lista de Notificações */}
        <div className="mt-5 space-y-3">
          {notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleNotificationRead(item.id)}
              className={`w-full text-left rounded-2xl p-5 border transition-all flex items-start gap-4 cursor-pointer ${
                item.isUnread
                  ? "bg-white border-brand-teal shadow-xs"
                  : "bg-white/80 border-line hover:border-brand-blue/40"
              }`}
            >
              <span
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  item.isUnread
                    ? "bg-brand-mint text-brand-teal"
                    : "bg-brand-sky text-brand-blue"
                }`}
              >
                <NotificationIcon type={item.iconType} />
              </span>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-brand-sky text-brand-blue text-[11px] font-bold">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted">{item.timeAgo}</span>
                    {item.isUnread && (
                      <span className="w-2.5 h-2.5 rounded-full bg-brand-teal" />
                    )}
                  </div>
                </div>
                <h3
                  className={`mt-2 text-sm text-brand-navy ${
                    item.isUnread ? "font-extrabold" : "font-semibold"
                  }`}
                >
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-muted leading-relaxed">{item.message}</p>
              </div>
            </button>
          ))}
        </div>
      </main>

      <SimpleFooter />
    </div>
  );
};

export default NotificationsPage;
