import { useState, useEffect, useCallback } from "react";
import { HttpClient } from "../services/http/HttpClient";
import { formatTimeAgo } from "../utils/date";
import type { NotificationIconType, NotificationItem } from "../types";

export const NOTIFICATIONS_UPDATED_EVENT = "inclusilink:notifications-updated";

export const useNotifications = (autoFetch: boolean = true) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(autoFetch);
  const [error, setError] = useState<string | null>(null);

  // Busca a quantidade exata de notificações não lidas no backend
  const fetchUnreadCount = useCallback(async (signal?: AbortSignal) => {
    try {
      const data = await HttpClient.getInstance().get<{ count: number }>(
        "/notifications/unread/count",
        signal ? { signal } : undefined
      );

      if (signal?.aborted) return;
      if (data && typeof data.count === "number") {
        setUnreadCount(data.count);
      }
    } catch (err: any) {
      if (err?.name === "AbortError" || signal?.aborted) {
        return;
      }
      // Silencia erro de count para não poluir UI
    }
  }, []);

  // Busca a lista completa de notificações
  const fetchNotifications = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await HttpClient.getInstance().get<any[]>(
        "/notifications",
        signal ? { signal } : undefined
      );

      if (signal?.aborted) return;

      const mapped: NotificationItem[] = data.map((item: any) => {
        let iconType: NotificationIconType = "comment";
        const cat = item.category?.toLowerCase() || "";
        if (cat.includes("candidatura") || cat.includes("entrevista") || item.iconType === "video")
          iconType = "video";
        else if (cat.includes("vaga") || item.iconType === "work") iconType = "work";
        else if (cat.includes("perfil") || item.iconType === "eye") iconType = "eye";
        else if (cat.includes("processo") || item.iconType === "celebration") iconType = "celebration";

        return {
          id: String(item.id),
          title: item.title || "Notificação",
          message: item.message || "",
          timeAgo: item.createdAt ? formatTimeAgo(item.createdAt) : "recente",
          category: item.category || "Geral",
          iconType,
          isUnread: item.unread ?? item.isUnread ?? true,
        };
      });

      setNotifications(mapped);
      // Sincroniza também a contagem com base na listagem recebida
      setUnreadCount(mapped.filter((n) => n.isUnread).length);
    } catch (err: any) {
      if (err?.name === "AbortError" || signal?.aborted) {
        return;
      }
      setError(err?.message || "Não foi possível carregar as notificações.");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!autoFetch) return;

    const controller = new AbortController();
    fetchNotifications(controller.signal);
    fetchUnreadCount(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchNotifications, fetchUnreadCount, autoFetch]);

  // Escuta atualizações de notificações disparadas por outras partes da aplicação
  useEffect(() => {
    const handleUpdate = () => {
      fetchUnreadCount();
    };

    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleUpdate);
    return () => {
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleUpdate);
    };
  }, [fetchUnreadCount]);

  const markAsRead = useCallback(async (id: string) => {
    const numericId = parseInt(id, 10);
    // Atualização otimista imediata na lista e no contador
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isUnread: false } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));

    if (!isNaN(numericId)) {
      try {
        await HttpClient.getInstance().patch(`/notifications/${numericId}/read`);
        window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
      } catch {
        // Ignora erro de rede
      }
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    // Atualização otimista imediata
    setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
    setUnreadCount(0);

    try {
      await HttpClient.getInstance().patch("/notifications/read-all");
      window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
    } catch {
      // Fallback para marcação individual se o batch falhar
      for (const notif of notifications.filter((n) => n.isUnread)) {
        const numId = parseInt(notif.id, 10);
        if (!isNaN(numId)) {
          HttpClient.getInstance().patch(`/notifications/${numId}/read`).catch(() => {});
        }
      }
    }
  }, [notifications]);

  const refetch = useCallback(async () => {
    await Promise.all([fetchNotifications(), fetchUnreadCount()]);
  }, [fetchNotifications, fetchUnreadCount]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refetch,
    markAsRead,
    markAllAsRead,
  };
};
