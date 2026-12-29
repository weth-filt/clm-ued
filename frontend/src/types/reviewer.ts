export type ReviewStatus =
  | "pending"
  | "exception"
  | "forwarded"
  | "revision";

export interface ContractClause {
  id: string;
  title: string;
  original: string;
  current: string;
  fixed?: boolean;
}

export interface ContractAttachment {
  name: string;
  url?: string;
}

export interface ReviewContract {
  id: string;
  title: string;
  type: string;
  creator: string;
  unit: string;
  partner: string;
  received: string;
  status: ReviewStatus;

  exception?: {
    kind: string;
    clauseId: string;
  };

  clauses: ContractClause[];

  attachments: ContractAttachment[];

  versions: {
    name: string;
    date: string;
  }[];

  review?: {
    note: string;
    reason?: string;
    completedAt: string;
  };
}

export interface ReviewNotification {
  id: number;
  contractId: string;
  type: "new" | "exception";
  message: string;
  date: string;
  read: boolean;
}