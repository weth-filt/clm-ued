export type ApprovalResult =
  | "approved"
  | "rejected"
  | "revision";

export interface ApprovalDecision {
  result: ApprovalResult;
  actor: string;
  date: string;
  note: string;
}

export interface ApprovalContract {
  id: string;
  title: string;
  unit: string;
  partner: string;
  value: number | null;

  clauses: {
    title: string;
    content: string;
  }[];

  review: {
    reviewer: string;
    note: string;
    date: string;
  };

  history: {
    actor: string;
    action: string;
    date: string;
  }[];

  decision?: ApprovalDecision;
}

export interface ApprovalNotice {
  id: string;
  contractId: string;
  date: string;
  read: boolean;
}

export const APPROVAL_LABELS = {
  pending: "Chờ duyệt",
  approved: "Đã phê duyệt nội bộ",
  rejected: "Từ chối",
  revision: "Yêu cầu chỉnh sửa",
} as const;

export function formatApprovalValue(
  value: number | null
) {
  if (value === null) return "Chưa xác định";
  if (value === 0) return "Không phát sinh";

  return value.toLocaleString("vi-VN") + " VNĐ";
}

export function formatApprovalDate(date: string) {
  return new Date(date).toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });
}