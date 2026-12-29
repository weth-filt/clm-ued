export type PartnerStatus =
  | "waiting"
  | "submitted"
  | "reviewing"
  | "approved";

export interface PartnerInfo {
  organization: string;
  taxCode: string;
  bankAccount: string;
  representative: string;
}

export interface SharedContract {
  id: string;
  title: string;
  unit: string;
  contact: string;
  period: string;
  status: PartnerStatus;
  info: PartnerInfo;

  clauses: {
    id: string;
    title: string;
    content: string;
  }[];
}

export interface PartnerInvite {
  email: string;
  contractId: string;
  otp: string;
  expiresAt: number;
  revoked?: boolean;
}

export interface PartnerRequest {
  id: string;
  contractId: string;
  clauseId: string;
  proposal: string;
  reason: string;
  date: string;
  status: "pending" | "received";
  response: string;
}

export interface PartnerReceipt {
  id: string;
  contractId: string;
  date: string;
  kind: "info" | "request";
}

export const PARTNER_STATUS: Record<
  PartnerStatus,
  string
> = {
  waiting: "Chờ đối tác bổ sung thông tin",
  submitted: "Đã gửi thông tin bổ sung",
  reviewing: "Đang thẩm định",
  approved: "Đã phê duyệt nội bộ",
};