import { apiRequest } from "./http";

export interface BootstrapResponse {
  contracts: Record<string, unknown>[];
  templates: Record<string, unknown>[];
  obligations: Record<string, unknown>[];
  notifications: Record<string, unknown>[];
}

export function fetchBootstrap() {
  return apiRequest<BootstrapResponse>("/api/clm/bootstrap");
}

export function createContractRecord(contract: Record<string, unknown>) {
  return apiRequest<{ success: boolean; contract: Record<string, unknown> }>(
    "/api/contracts",
    { method: "POST", body: contract },
  );
}

export function updateContractRecord(
  id: string,
  contract: Record<string, unknown>,
) {
  return apiRequest<{ success: boolean; contract: Record<string, unknown> }>(
    `/api/contracts/${id}`,
    { method: "PUT", body: contract },
  );
}

export function syncContractToHemis(
  id: string,
  mode: "db3" | "db16" = "db3",
  actorName?: string,
) {
  return apiRequest<{ success: boolean; syncLog: Record<string, unknown> }>(
    `/api/contracts/${id}/sync-hemis`,
    { method: "POST", body: { mode, actorName } },
  );
}
