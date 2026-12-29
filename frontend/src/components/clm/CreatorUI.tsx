import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import Card from "../ui/Card";
import Badge from "../ui/StatusBadge";

import {
  EmptyState,
} from "../ui/States";

import BackBar from "../navigation/BackBar";

export { default as Table } from "../ui/DataTable";

export { default as Dialog } from "../ui/Modal";

export function Toolbar({
  backTo = "/creator",
  backLabel,
  children,
}: {
  backTo?: string;
  backLabel?: string;
  children?: ReactNode;
}) {
  return (
    <BackBar
      to={backTo}
      label={backLabel}
      variant="creator"
    >
      {children}
    </BackBar>
  );
}

export const Panel = Card;

export const Empty = EmptyState;

export function Tag({
  children,
  tone = "blue",
}: {
  children: ReactNode;

  tone?:
    | "blue"
    | "green"
    | "yellow"
    | "red"
    | "gray";
}) {
  return (
    <Badge
      className={`clm-tag clm-tag-${tone}`}
    >
      {children}
    </Badge>
  );
}

export function Status({
  status,
}: {
  status: string;
}) {
  const tone =
    status === "Cần chỉnh sửa"
      ? "red"
      : status.includes("Chờ") ||
          status.includes("khóa")
        ? "yellow"
        : status.includes("phê duyệt") ||
            status.includes("chấp thuận")
          ? "green"
          : "blue";

  return (
    <Tag tone={tone}>
      {status}
    </Tag>
  );
}

export function MissingContract() {
  return (
    <>
      <Toolbar />

      <Panel title="Không tìm thấy hồ sơ">
        <Empty
          message="Hồ sơ không tồn tại."
        />

        <Link
          to="/creator/contracts"
          className="clm-btn"
        >
          Về danh sách hợp đồng
        </Link>
      </Panel>
    </>
  );
}