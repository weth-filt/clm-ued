import {
  CREATOR_STATUSES,
} from "../constants/contractStatus";

export type ContractStatus =
  (typeof CREATOR_STATUSES)[number];

export interface ContractTemplate {
  id: string;
  version: string;
  name: string;
  type: string;
  description: string;
  fixedClause: string;
}

export interface CreatorContract {
  id: string;
  templateId: string;
  title: string;
  type: string;
  department: string;
  partner: string;
  email: string;
  value: string;
  quantity: string;
  scope: string;
  start: string;
  end: string;
  created: string;
  status: ContractStatus;
  locked: boolean;
  version: string;

  attachments: string[];

  history: {
    date: string;
    actor: string;
    action: string;
  }[];

  deadline?: {
    title: string;
    date: string;
  };

  invitation?: {
    email: string;
    fields: string[];
    expiresAt: string;
  };

  conflict?: {
    previous: string;
    current: string;
  };

  reviewer?: string;
  reviewNote?: string;
  externalReason?: string;
}

export interface ClauseRequest {
  id: string;
  contractId: string;
  clause: string;
  proposedBy: string;
  reason: string;
  date: string;

  status:
    | "Chờ thẩm định ngoại lệ"
    | "Đã chấp thuận"
    | "Từ chối";
}

export interface CreatorNotice {
  id: string;
  type: string;
  title: string;
  date: string;
  read: boolean;
  contractId?: string;
}