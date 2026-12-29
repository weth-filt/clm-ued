export const ROLES = [
  "admin",
  "creator",
  "reviewer",
  "approver",
  "manager",
  "partner",
] as const;

export type UserRole =
  (typeof ROLES)[number];

export const ROLE_HOME: Record<
  UserRole,
  string
> = {
  admin: "/admin",
  creator: "/creator",
  reviewer: "/reviewer",
  approver: "/approver",
  manager: "/manager",
  partner: "/partner",
};

export const ROLE_LABEL: Record<
  UserRole,
  string
> = {
  admin: "Admin",
  creator: "Người tạo hợp đồng",
  reviewer: "Người thẩm định",
  approver: "Người duyệt",
  manager: "Quản lý hệ thống",
  partner: "Đối tác",
};

export function isUserRole(
  value: unknown
): value is UserRole {
  return (
    typeof value === "string" &&
    ROLES.some((role) => role === value)
  );
}