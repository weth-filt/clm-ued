import { apiRequest } from "./http";

export function createTemplateRecord(template: Record<string, unknown>) {
  return apiRequest<{ success: boolean; template: Record<string, unknown> }>(
    "/api/templates",
    { method: "POST", body: template },
  );
}

export function updateTemplateRecord(
  id: string,
  template: Record<string, unknown>,
) {
  return apiRequest<{ success: boolean; template: Record<string, unknown> }>(
    `/api/templates/${id}`,
    { method: "PUT", body: template },
  );
}

export function deleteTemplateRecord(id: string) {
  return apiRequest<{ success: boolean }>(`/api/templates/${id}`, {
    method: "DELETE",
  });
}
