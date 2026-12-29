import type { ReactNode } from "react";

interface CardProps {
  title?: ReactNode;
  children: ReactNode;
  className?: string;

  variant?:
    | "creator"
    | "reviewer"
    | "shared";
}

export function Card({
  title,
  children,
  variant = "creator",
  className = "",
}: CardProps) {
  if (variant === "creator") {
    return (
      <section className={`clm-panel ${className}`}>
        {title && (
          <h1 className="clm-panel-title">
            {title}
          </h1>
        )}

        <div className="clm-panel-body">
          {children}
        </div>
      </section>
    );
  }

  if (variant === "reviewer") {
    return (
      <section className={`rv-panel ${className}`}>
        {title && <h3>{title}</h3>}

        {children}
      </section>
    );
  }

  return (
    <section className={`ui-card ${className}`}>
      {title && (
        <header className="ui-card-header">
          {title}
        </header>
      )}

      <div className="ui-card-body">
        {children}
      </div>
    </section>
  );
}

export default Card;