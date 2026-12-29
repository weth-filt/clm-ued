import type { ReactNode } from "react";
import SharedBackBar from "../navigation/BackBar";

import type {
  ReviewStatus,
} from "../../types/reviewer";

import {
  REVIEW_STATUS_LABELS,
} from "../../constants/contractStatus";

import Card from "../ui/Card";

import Badge from "../ui/StatusBadge";

import {
  EmptyState as SharedEmptyState,
} from "../ui/States";

export function StatusBadge({
  status,
}: {
  status: ReviewStatus;
}) {
  return (
    <Badge
      className={`rv-badge rv-badge-${status}`}
    >
      {REVIEW_STATUS_LABELS[status]}
    </Badge>
  );
}

export function PageHeading({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <h2 className="rv-page-heading">
      {children}
    </h2>
  );
}

export function Panel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Card
      title={title}
      variant="reviewer"
    >
      {children}
    </Card>
  );
}

export function BackBar({
  to = "/reviewer",
  label = "Quay lại trang chủ",
  children,
}: {
  to?: string;
  label?: string;
  children?: ReactNode;
}) {
  return (
    <SharedBackBar
      to={to}
      label={label}
      variant="reviewer"
    >
      {children}
    </SharedBackBar>
  );
}


export function EmptyState({
  message = "Không tìm thấy hồ sơ phù hợp.",
}: {
  message?: string;
}) {
  return (
    <SharedEmptyState
      message={message}
      variant="reviewer"
    />
  );
}

export function PermissionNotice() {
  return (
    <p className="rv-permission">
      <strong>Phạm vi quyền hạn: </strong>

      Người thẩm định chỉ được xem hồ sơ,
      ghi nhận xét, yêu cầu chỉnh sửa
      và chuyển duyệt; không được trực tiếp
      chỉnh sửa nội dung hoặc phê duyệt cuối cùng.
    </p>
  );
}