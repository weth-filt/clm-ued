import type {
  ReviewStatus,
} from "../types/reviewer";

export const CREATOR_STATUSES = [
  "Bản nháp",
  "Cần chỉnh sửa",
  "Chờ thẩm định",
  "Chờ thẩm định ngoại lệ",
  "Đã phê duyệt nội bộ",
] as const;

export const REVIEW_STATUS_LABELS: Record<
  ReviewStatus,
  string
> = {
  pending: "Chờ thẩm định",

  exception: "Có điều khoản ngoại lệ",

  forwarded: "Đã chuyển duyệt BGH",

  revision: "Yêu cầu chỉnh sửa",
};