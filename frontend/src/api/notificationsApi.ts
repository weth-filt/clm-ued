import { apiRequest } from "./http";

export function markAllNotificationsRead() {
  return apiRequest<{ success: boolean }>("/api/notifications/read-all", {
    method: "POST",
  });
}

export function markNotificationRead(id: string) {
  return apiRequest<{ success: boolean }>(`/api/notifications/${id}/read`, {
    method: "PATCH",
  });
}
