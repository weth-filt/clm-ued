import { useState } from "react";

import { useManager } from "../context/ManagerContext";

import type {
  NotificationFeed,
  PortalNotice,
} from "../context/NotificationContext";

import { managerDate } from "../types/manager";

// Các nhóm sự kiện được phép hiển thị
const categories: Record<string, string> = {
  TEMPLATE_CREATE: "Quản lý mẫu",
  TEMPLATE_PUBLISH: "Phiên bản mẫu",
  TEMPLATE_RESTORE: "Phiên bản mẫu",
  CLAUSE_SAVE: "Điều khoản chuẩn",
  WORKFLOW_UPDATE: "Cấu hình quy trình",
  REMINDER_UPDATE: "Cấu hình nhắc thời hạn",
};

export default function useManagerNotifications(): NotificationFeed {
  const { audit } = useManager();

  const [readIds, setReadIds] = useState<Set<string>>(
    () => new Set()
  );

  const items: PortalNotice[] = audit
    .filter((item) =>
      Object.prototype.hasOwnProperty.call(
        categories,
        item.event
      )
    )
    .map((item) => ({
      id: item.id,
      category: categories[item.event],
      message: item.action + " · " + item.target,
      date: managerDate(item.date),
      timestamp: Date.parse(item.date) || 0,
      read: readIds.has(item.id),
      to:
        "/manager/audit/" +
        encodeURIComponent(item.id),
    }))
    .sort((a, b) => b.timestamp - a.timestamp);

  function markRead(id: string) {
    setReadIds(
      (previous) => new Set([...previous, id])
    );
  }

  function markAllRead() {
    setReadIds(
      (previous) =>
        new Set([
          ...previous,
          ...items.map((item) => item.id),
        ])
    );
  }

  return {
    items,
    homeTo: "/manager",
    allTo: "/manager/notifications",
    markRead,
    markAllRead,
  };
}