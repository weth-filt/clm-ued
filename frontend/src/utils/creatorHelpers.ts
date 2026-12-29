import type { CreatorContract } from "../types/creatorDemo";

export const contractPath = (id: string) =>
  `/creator/contracts/${encodeURIComponent(id)}`;

export const nowText = () =>
  new Date().toLocaleString("vi-VN");

export function today() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function formatDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? date.split("-").reverse().join("/")
    : date || "—";
}

export function daysUntil(date: string) {
  const end = Date.parse(date + "T00:00:00Z");
  const current = Date.parse(today() + "T00:00:00Z");

  return Math.round((end - current) / 86400000);
}

export function isLocked(contract: CreatorContract) {
  return (
    contract.locked &&
    (!contract.invitation ||
      Date.parse(contract.invitation.expiresAt) > Date.now())
  );
}

export function canEdit(contract: CreatorContract) {
  return (
    !isLocked(contract) &&
    !contract.conflict &&
    (
      contract.status === "Bản nháp" ||
      contract.status === "Cần chỉnh sửa"
    )
  );
}

export function money(value: string) {
  return value && Number.isFinite(Number(value))
    ? Number(value).toLocaleString("vi-VN") + " VNĐ"
    : "Chưa xác định";
}

export function validateFile(file?: File) {
  if (!file) {
    return "Vui lòng chọn tệp dự thảo.";
  }

  if (!/\.(pdf|docx)$/i.test(file.name)) {
    return "Chỉ hỗ trợ file PDF hoặc DOCX.";
  }

  if (file.size > 20 * 1024 * 1024) {
    return "File không được vượt quá 20 MB.";
  }

  return "";
}