import { useState, useEffect, useCallback } from "react";
import { HttpClient } from "../services/http/HttpClient";
import type { NotificationIconType, NotificationItem } from "../types";

export const useNotifications = (autoFetch: boolean = true) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(autoFetch);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await HttpClient.getInstance().get<any[]>("/notifications");

      const mapped: NotificationItem[] = data.map((item: any) => {
        let iconType: NotificationIconType = "comment";
        const cat = item.category?.toLowerCase() || "";
        if (cat.includes("candidatura") || cat.includes("entrevista") || item.iconType === "video") iconType = "video";
        else if (cat.includes("vaga") || item.iconType === "work") iconType = "work";
        else if (cat.includes("perfil") || item.iconType === "eye") iconType = "eye";
        else if (cat.includes("processo") || item.iconType === "celebration") iconType = "celebration";

        return {
          id: String(item.id),
          title: item.title || "Notificação",
          message: item.message || "",
          timeAgo: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "recente",
          category: item.category || "Geral",
          iconType,
          isUnread: item.unread ?? item.isUnread ?? true,
        };
      });

      setNotifications(mapped);
    } catch (err: any) {
      setError(err?.message || "Não foi possível carregar as notificações.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoFetch) {
      fetchNotifications();
    }
  }, [fetchNotifications, autoFetch]);

  const markAsRead = useCallback(async (id: string) => {
    const numericId = parseInt(id, 10);
    // Atualização otimista
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isUnread: false } : n))
    );

    if (!isNaN(numericId)) {
      try {
        await HttpClient.getInstance().patch(`/notifications/${numericId}/read`);
      } catch {
        // Ignora erro de rede
      }
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
    for (const notif of notifications.filter((n) => n.isUnread)) {
      const numId = parseInt(notif.id, 10);
      if (!isNaN(numId)) {
        HttpClient.getInstance().patch(`/notifications/${numId}/read`).catch(() => {});
      }
    }
  }, [notifications]);

  const unreadCount = notifications.filter((n) => n.isUnread).length;

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refetch: fetchNotifications,
    markAsRead,
    markAllAsRead,
  };
};
