import type {
  ButtonHTMLAttributes,
} from "react";

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?:
    | "primary"
    | "secondary"
    | "danger"
    | "warning"
    | "success";

  size?: "sm" | "md" | "lg";

  loading?: boolean;
}

export function Button({
  children,
  type = "button",
  tone = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      className={[
        "ui-button",
        `ui-button-${tone}`,
        `ui-button-${size}`,
        className,
      ].join(" ")}
    >
      {loading ? "Đang xử lý..." : children}
    </button>
  );
}

export default Button;