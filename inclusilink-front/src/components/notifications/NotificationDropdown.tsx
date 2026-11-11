import React, { useRef, useEffect } from "react";
import { useNotifications } from "../../hooks/useNotifications";
import { useNavigation } from "../../hooks/useNavigation";
import { InclusiSpinner } from "../feedback/InclusiSpinner";
import {
  BellIcon,
  CheckCircle,
  EyeIcon,
  VideoIcon,
  BriefcaseIcon,
} from "../ui/Icons";
import type { NotificationIconType, NotificationItem } from "../../types";

const renderIcon = (type: NotificationIconType) => {
  switch (type) {
    case "video":
      return <VideoIcon className="w-4 h-4 text-brand-blue" />;
    case "work":
      return <BriefcaseIcon className="w-4 h-4 text-emerald-600" />;
    case "eye":
      return <EyeIcon className="w-4 h-4 text-amber-600" />;
    case "celebration":
      return <CheckCircle className="w-4 h-4 text-brand-teal" />;
    default:
      return <BellIcon className="w-4 h-4 text-brand-blue" />;
  }
};

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  isOpen,
  onClose,
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { go } = useNavigation();
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
  } = useNotifications(isOpen);

  // Fecha o dropdown ao clicar fora ou pressionar ESC
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const recentNotifications = notifications.slice(0, 6);

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 sm:left-0 sm:right-auto mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-line z-50 overflow-hidden"
      style={{ top: "100%" }}
    >
      {/* Cabeçalho do Dropdown */}
      <div className="p-4 bg-surface border-b border-line flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BellIcon className="w-4 h-4 text-brand-blue" />
          <h3 className="text-sm font-bold text-brand-navy">Notificações</h3>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-brand-blue text-white text-[11px] font-bold">
              {unreadCount} nova{unreadCount > 1 ? "s" : ""}
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllAsRead()}
            className="text-xs font-semibold text-brand-blue hover:underline cursor-pointer"
          >
            Marcar lidas
          </button>
        )}
      </div>

      {/* Lista de Notificações */}
      <div className="max-h-80 overflow-y-auto divide-y divide-line">
        {loading && (
          <div className="p-6 flex items-center justify-center">
            <InclusiSpinner size="sm" label="Carregando..." showText />
          </div>
        )}

        {!loading && recentNotifications.length === 0 && (
          <div className="p-8 text-center">
            <p className="text-xs font-bold text-ink">Nenhuma notificação por aqui</p>
            <p className="text-[11px] text-muted mt-0.5">Tudo limpo na sua caixa de entrada!</p>
          </div>
        )}

        {!loading &&
          recentNotifications.map((notif: NotificationItem) => (
            <div
              key={notif.id}
              onClick={() => markAsRead(notif.id)}
              className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer hover:bg-surface/80 ${
                notif.isUnread ? "bg-brand-sky/20" : "bg-white"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  notif.isUnread ? "bg-white shadow-xs" : "bg-surface"
                }`}
              >
                {renderIcon(notif.iconType)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h4
                    className={`text-xs truncate ${
                      notif.isUnread
                        ? "font-bold text-brand-navy"
                        : "font-semibold text-ink"
                    }`}
                  >
                    {notif.title}
                  </h4>
                  {notif.isUnread && (
                    <span className="w-2 h-2 rounded-full bg-brand-blue shrink-0" />
                  )}
                </div>

                <p className="text-[11px] text-muted line-clamp-2 mt-0.5">
                  {notif.message}
                </p>

                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[9px] font-bold text-brand-blue uppercase bg-brand-sky px-1.5 py-0.5 rounded">
                    {notif.category}
                  </span>
                  <span className="text-[10px] text-muted">{notif.timeAgo}</span>
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Rodapé com link para página cheia */}
      <div className="p-3 bg-surface border-t border-line text-center">
        <button
          type="button"
          onClick={() => {
            onClose();
            go("notificacoes");
          }}
          className="text-xs font-bold text-brand-blue hover:underline cursor-pointer"
        >
          Ver todas as notificações →
        </button>
      </div>
    </div>
  );
};
