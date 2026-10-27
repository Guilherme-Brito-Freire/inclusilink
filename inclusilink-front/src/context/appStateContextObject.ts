import { createContext } from "react";
import type { FeedPost, JobItem, LatLng, NotificationItem } from "../types";

export interface AppStateContextValue {
  posts: FeedPost[];
  addPost: (input: { title: string; tag: string; content: string; location: string }) => void;
  togglePostLike: (postId: string) => void;
  addPostComment: (postId: string, text: string) => void;
  jobList: JobItem[];
  addJob: (job: JobItem) => void;
  appliedJobIds: string[];
  applyToJob: (jobId: string) => void;
  userLocation: LatLng;
  jobDistancesKm: Record<string, number>;
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  simulateNotification: () => void;
  markAllNotificationsRead: () => void;
  toggleNotificationRead: (id: string) => void;
}

export const AppStateContext = createContext<AppStateContextValue | undefined>(undefined);
