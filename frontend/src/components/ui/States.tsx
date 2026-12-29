import {
  FolderOpen,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import Button from "./Button";

type StateVariant =
  | "creator"
  | "reviewer"
  | "shared";

interface StateProps {
  message?: string;
  variant?: StateVariant;
}

export function EmptyState({
  message = "Không có dữ liệu phù hợp.",
  variant = "creator",
}: StateProps) {
  const className = {
    creator: "clm-empty",
    reviewer: "rv-empty",
    shared: "ui-state",
  }[variant];

  return (
    <div
      className={`${className} ui-state-content`}
      role="status"
    >
      <FolderOpen size={30} />

      <span>{message}</span>
    </div>
  );
}

export function LoadingState({
  message = "Đang tải dữ liệu...",
}: StateProps) {
  return (
    <div
      className="ui-state ui-state-content"
      role="status"
    >
      <LoaderCircle
        size={28}
        className="ui-spinner"
      />

      <span>{message}</span>
    </div>
  );
}

export function ErrorState({
  message = "Không thể tải dữ liệu.",
  onRetry,
}: StateProps & {
  onRetry?: () => void;
}) {
  return (
    <div
      className="ui-state ui-state-content"
      role="alert"
    >
      <AlertCircle size={28} />

      <span>{message}</span>

      {onRetry && (
        <Button
          tone="secondary"
          onClick={onRetry}
        >
          Thử lại
        </Button>
      )}
    </div>
  );
}

export default EmptyState;