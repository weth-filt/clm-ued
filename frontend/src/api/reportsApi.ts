import { apiRequest } from "./http";

export interface LmsContractsFeed {
  summary: {
    total: number;
    pendingReview: number;
    pendingApproval: number;
    waitingPartner: number;
    approvedOrActive: number;
  };
  contracts: Record<string, unknown>[];
}

export function fetchContractsReportFeed() {
  return apiRequest<LmsContractsFeed>("/api/lms/contracts-feed");
}
