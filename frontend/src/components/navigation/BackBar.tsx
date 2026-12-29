import type { ReactNode } from "react";

import { Link } from "react-router-dom";

import { ArrowLeft } from "lucide-react";

interface BackBarProps {
  to: string;
  label?: string | undefined;
  children?: ReactNode;

  variant?:
    | "creator"
    | "reviewer"
    | "shared";
}

export default function BackBar({
  to,
  label = "Quay lại trang chủ",
  children,
  variant = "creator",
}: BackBarProps) {
  const classes = {
    creator: {
      wrapper: "clm-toolbar",
      link: "clm-back",
      actions: "clm-actions",
    },

    reviewer: {
      wrapper: "rv-back-bar",
      link: "rv-back-link",
      actions: "rv-back-actions",
    },

    shared: {
      wrapper: "ui-back-bar",
      link: "ui-back-link",
      actions: "ui-back-actions",
    },
  }[variant];

  return (
    <div className={classes.wrapper}>
      <Link
        to={to}
        className={classes.link}
      >
        <ArrowLeft size={17} />

        {label}
      </Link>

      <div className={classes.actions}>
        {children}
      </div>
    </div>
  );
}