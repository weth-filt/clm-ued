import { createContext, useContext } from "react";

export interface PortalNotice {
  id: string;
  category: string;
  message: string;
  date: string;
  timestamp: number;
  read: boolean;
  to?: string;
}

export interface NotificationFeed {
  items: PortalNotice[];
  homeTo: string;
  allTo: string;

  markRead: (id: string) => void;

  markAllRead: () => void;
}

export const NotificationContext = createContext<NotificationFeed | null>(null);

export function usePortalNotifications() {
  return useContext(NotificationContext);
}
