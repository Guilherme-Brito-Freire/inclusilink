import { useCallback, useEffect, useState, type ReactNode } from "react";
import { initialFeedPosts } from "../feature/feed/feedData";
import { jobs as initialJobs } from "../feature/jobs/jobsData";
import { initialNotifications } from "../feature/notifications/notificationsData";
import {
  calculateDistanceKm,
  DEFAULT_USER_LOCATION,
  getUserLocation,
} from "../services/locationService";
import type { FeedPost, JobItem, LatLng, NotificationItem } from "../types";
import { AppStateContext } from "./appStateContextObject";

function buildDistancesMap(origin: LatLng, list: JobItem[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const job of list) {
    map[job.id] = calculateDistanceKm(origin, job.coordinates);
  }
  return map;
}

export const AppStateProvider = ({ children }: { children: ReactNode }) => {
  const [posts, setPosts] = useState<FeedPost[]>(initialFeedPosts);
  const [jobList, setJobList] = useState<JobItem[]>(initialJobs);
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>(["job_1"]);
  const [userLocation, setUserLocation] = useState<LatLng>(DEFAULT_USER_LOCATION);
  const [jobDistancesKm, setJobDistancesKm] = useState<Record<string, number>>(() =>
    buildDistancesMap(DEFAULT_USER_LOCATION, initialJobs),
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);

  useEffect(() => {
    let active = true;
    getUserLocation().then((loc) => {
      if (!active) return;
      setUserLocation(loc);
      setJobDistancesKm(buildDistancesMap(loc, jobList));
    });
    return () => {
      active = false;
    };
  }, [jobList]);

  const addPost = useCallback(
    (input: { title: string; tag: string; content: string; location: string }) => {
      const newPost: FeedPost = {
        id: `post_${Date.now()}`,
        authorName: "Gabriel Silva",
        authorRole: "Desenvolvedor Mobile • Flutter & Acessibilidade",
        timeAgo: "agora",
        tag: input.tag,
        title: input.title,
        content: input.content,
        fullDescription: input.content,
        location: input.location || "São Paulo, SP",
        accessibilityFeatures: ["Publicação Acessível", "Comunidade InclusiLink"],
        highlights: ["Compartilhado pela comunidade InclusiLink"],
        bannerIcon: "tips",
        bannerHighlight: input.title,
        initialLikes: 1,
        isLiked: true,
        comments: [],
      };
      setPosts((prev) => [newPost, ...prev]);
    },
    [],
  );

  const togglePostLike = useCallback((postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.isLiked;
        return {
          ...p,
          isLiked: nextLiked,
          initialLikes: nextLiked ? p.initialLikes + 1 : Math.max(0, p.initialLikes - 1),
        };
      }),
    );
  }, []);

  const addPostComment = useCallback((postId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: [
            ...p.comments,
            {
              id: `c_${Date.now()}`,
              authorName: "Gabriel Silva",
              authorRole: "Membro InclusiLink",
              timeAgo: "agora",
              text: trimmed,
            },
          ],
        };
      }),
    );
  }, []);

  const addJob = useCallback(
    (job: JobItem) => {
      setJobList((prev) => {
        const next = [job, ...prev];
        setJobDistancesKm(buildDistancesMap(userLocation, next));
        return next;
      });
    },
    [userLocation],
  );

  const applyToJob = useCallback((jobId: string) => {
    setAppliedJobIds((prev) => (prev.includes(jobId) ? prev : [...prev, jobId]));
  }, []);

  const simulateNotification = useCallback(() => {
    const newItem: NotificationItem = {
      id: `notif_${Date.now()}`,
      title: "Banco Horizonte avançou seu currículo!",
      message:
        "Você passou para a etapa de conversa com o gestor na vaga de Desenvolvedor(a) Front-End Júnior.",
      timeAgo: "agora",
      category: "Processo Seletivo",
      iconType: "celebration",
      isUnread: true,
    };
    setNotifications((prev) => [newItem, ...prev]);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
  }, []);

  const toggleNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isUnread: !n.isUnread } : n)),
    );
  }, []);

  const unreadNotificationsCount = notifications.filter((n) => n.isUnread).length;

  return (
    <AppStateContext.Provider
      value={{
        posts,
        addPost,
        togglePostLike,
        addPostComment,
        jobList,
        addJob,
        appliedJobIds,
        applyToJob,
        userLocation,
        jobDistancesKm,
        notifications,
        unreadNotificationsCount,
        simulateNotification,
        markAllNotificationsRead,
        toggleNotificationRead,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};
