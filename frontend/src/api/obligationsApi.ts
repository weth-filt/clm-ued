import { apiRequest } from "./http";

export function createObligationRecord(payload: {
  contractId: string;
  type: "acceptance" | "payment_record" | "liquidation";
  title: string;
  dueDate: string;
  amountVnd?: number;
}) {
  return apiRequest<{ success: boolean; obligation: Record<string, unknown> }>(
    "/api/obligations",
    { method: "POST", body: payload },
  );
}

export function completeObligationRecord(
  id: string,
  payload: { referenceDocNo?: string; note?: string },
) {
  return apiRequest<{ success: boolean; obligation: Record<string, unknown> }>(
    `/api/obligations/${id}/complete`,
    { method: "PATCH", body: payload },
  );
}
