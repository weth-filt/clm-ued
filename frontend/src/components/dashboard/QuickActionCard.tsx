import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface QuickActionCardProps {
  to: string;
  title: string;
  description: string;
  icon: ReactNode;

  variant?: "creator" | "reviewer" | "shared";

  color?: "blue" | "green" | "orange" | "red";

  warning?: boolean;
}

export default function QuickActionCard({
  to,
  title,
  description,
  icon,
  variant = "creator",
  color = "blue",
  warning = false,
}: QuickActionCardProps) {
  const prefix =
    variant === "creator"
      ? "creator"
      : variant === "reviewer"
        ? "rv"
        : "ui";

  return (
    <Link
      to={to}
      className={`${prefix}-feature-card`}
    >
      <div
        className={[
          `${prefix}-feature-icon`,
          `${prefix}-icon-${color}`,
          warning ? "warning is-warning" : "",
        ].join(" ")}
      >
        {icon}
      </div>

      {variant === "creator" ? (
        <h2>{title}</h2>
      ) : (
        <h3>{title}</h3>
      )}

      <p>{description}</p>
    </Link>
  );
}