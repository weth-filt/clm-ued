import type { ReactNode } from "react";

type BadgeTone =
  | "blue"
  | "green"
  | "yellow"
  | "red"
  | "gray";

interface StatusBadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function StatusBadge({
  children,
  tone = "gray",
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={
        className ||
        `ui-badge ui-badge-${tone}`
      }
    >
      {children}
    </span>
  );
}

export default StatusBadge;