import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import {
  initialContracts,
  initialNotifications,
} from "../data/reviewerData";

import type {
  ReviewContract,
  ReviewNotification,
} from "../data/reviewerData";

interface ReviewerContextType {
  userName: string;

  contracts: ReviewContract[];

  notifications: ReviewNotification[];

  drafts: Record<string, string>;

  saveDraft: (id: string, note: string) => void;

  completeReview: (
    id: string,
    status: "forwarded" | "revision",
    note: string,
    reason?: string
  ) => void;

  markNotificationRead: (id: number) => void;
}

const ReviewerContext =
  createContext<ReviewerContextType | undefined>(
    undefined
  );

export function isPending(
  contract: ReviewContract
): boolean {
  return (
    contract.status === "pending" ||
    contract.status === "exception"
  );
}

export function ReviewerProvider({
  children,
  userName,
}: {
  children: ReactNode;
  userName: string;
}) {
  const [contracts, setContracts] =
    useState<ReviewContract[]>(initialContracts);

  const [notifications, setNotifications] =
    useState<ReviewNotification[]>(
      initialNotifications
    );

  const [drafts, setDrafts] = useState<
    Record<string, string>
  >({});

  function saveDraft(id: string, note: string) {
    setDrafts((previous) => ({
      ...previous,
      [id]: note,
    }));
  }

  function completeReview(
    id: string,
    status: "forwarded" | "revision",
    note: string,
    reason?: string
  ) {
    setContracts((previous) =>
      previous.map((contract) => {
        if (
          contract.id !== id ||
          !isPending(contract)
        ) {
          return contract;
        }

        return {
          ...contract,

          status,

          review: {
            note,
            ...(reason ? { reason } : {}),
            completedAt:
              new Date().toLocaleDateString("vi-VN"),
          },
        };
      })
    );
  }

  function markNotificationRead(id: number) {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? {
              ...notification,
              read: true,
            }
          : notification
      )
    );
  }

  return (
    <ReviewerContext.Provider
      value={{
        userName,
        contracts,
        notifications,
        drafts,
        saveDraft,
        completeReview,
        markNotificationRead,
      }}
    >
      {children}
    </ReviewerContext.Provider>
  );
}

export function useReviewer() {
  const context = useContext(ReviewerContext);

  if (!context) {
    throw new Error(
      "useReviewer phải được sử dụng trong ReviewerProvider"
    );
  }

  return context;
}