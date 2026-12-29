import {
  useCreatorDemo,
} from "../context/CreatorDemoContext";

import {
  useReviewer,
} from "../context/ReviewerContext";

import {
  useApprover,
} from "../context/ApproverContext";

import type {
  NotificationFeed,
  PortalNotice,
} from "../context/NotificationContext";

import {
  contractPath,
} from "../utils/creatorHelpers";

import {
  formatApprovalDate,
} from "../types/approver";

function timestamp(value: string) {
  const date = value.match(
    /(\d{1,2})\/(\d{1,2})\/(\d{4})/
  );

  if (date) {
    const time = value.match(
      /(\d{1,2}):(\d{2})(?::(\d{2}))?/
    );

    return Date.UTC(
      +date[3],
      +date[2] - 1,
      +date[1],
      Number(time?.[1] ?? 0) - 7,
      Number(time?.[2] ?? 0),
      Number(time?.[3] ?? 0)
    );
  }

  return Date.parse(value) || 0;
}

const newest = (items: PortalNotice[]) =>
  items.sort(
    (a, b) => b.timestamp - a.timestamp
  );

/* Người tạo hợp đồng */

export function useCreatorNotifications(): NotificationFeed {
  const {
    notices,
    contracts,
    markRead,
  } = useCreatorDemo();

  return {
    homeTo: "/creator",
    allTo: "/creator/notifications",

    items: newest(
      notices.map((n) => ({
        id: n.id,
        category: n.type,
        message: n.title,
        date: n.date,
        timestamp: timestamp(n.date),
        read: n.read,

        to:
          n.contractId &&
          contracts.some(
            (c) => c.id === n.contractId
          )
            ? contractPath(n.contractId)
            : undefined,
      }))
    ),

    markRead,

    markAllRead: () => markRead(),
  };
}

/* Người thẩm định */

export function useReviewerNotifications(): NotificationFeed {
  const {
    notifications,
    contracts,
    markNotificationRead,
  } = useReviewer();

  return {
    homeTo: "/reviewer",
    allTo: "/reviewer/notifications",

    items: newest(
      notifications.map((n) => {
        const contract = contracts.find(
          (c) => c.id === n.contractId
        );

        return {
          id: String(n.id),

          category:
            n.type === "exception"
              ? "Ngoại lệ điều khoản"
              : "Hồ sơ mới",

          message: n.message,
          date: n.date,
          timestamp: timestamp(n.date),
          read: n.read,

          to: contract
            ? "/reviewer/" +
              (
                n.type === "exception" &&
                contract.exception
                  ? "exceptions/"
                  : "detail/"
              ) +
              encodeURIComponent(n.contractId)
            : undefined,
        };
      })
    ),

    markRead: (id) =>
      markNotificationRead(Number(id)),

    markAllRead: () =>
      notifications
        .filter((n) => !n.read)
        .forEach((n) =>
          markNotificationRead(n.id)
        ),
  };
}

/* Người duyệt hợp đồng */

export function useApproverNotifications(): NotificationFeed {
  const {
    notices,
    contracts,
    markRead,
  } = useApprover();

  return {
    homeTo: "/approver",
    allTo: "/approver/notifications",

    items: newest(
      notices.map((n) => {
        const contract = contracts.find(
          (c) => c.id === n.contractId
        );

        return {
          id: n.id,
          category: "Đã thẩm định",

          message: contract
            ? n.contractId +
              " · " +
              contract.title +
              " đã được chuyển trình phê duyệt."
            : n.contractId +
              " đã được chuyển trình phê duyệt.",

          date: formatApprovalDate(n.date),
          timestamp: timestamp(n.date),
          read: n.read,

          to: contract
            ? "/approver/" +
              (contract.decision
                ? "history/"
                : "detail/") +
              encodeURIComponent(contract.id)
            : undefined,
        };
      })
    ),

    markRead,

    markAllRead: () =>
      notices
        .filter((n) => !n.read)
        .forEach((n) => markRead(n.id)),
  };
}