import { useEffect, useState } from "react";

import {
  Filter,
  ListFilter,
  Search,
} from "lucide-react";

import "../../styles/portal-common.css";

export interface FilterOption {
  value: string;
  label: string;
}

export type FilterField = {
  key: string;
  label: string;
  wide?: boolean;
  placeholder?: string;
} & (
  | {
      kind: "search" | "date";
    }
  | {
      kind: "select";
      options: FilterOption[];
    }
);

interface FilterBarProps {
  title?: string;
  fields: FilterField[];
  values: Record<string, string>;

  onChange: (key: string, value: string) => void;
  onReset: () => void;

  totalCount: number;
  resultCount: number;
  countLabel?: string;
  error?: string;
}

export default function FilterBar({
  title = "Bộ lọc hồ sơ",
  fields,
  values,
  onChange,
  onReset,
  totalCount,
  resultCount,
  countLabel = "hồ sơ",
  error,
}: FilterBarProps) {
  const [draft, setDraft] = useState(values);

  useEffect(() => {
    setDraft(values);
  }, [values]);

  return (
    <section className="portal-filter">

      {/* TIÊU ĐỀ */}
      <div className="portal-filter-heading">
        <h3>
          <Filter size={16} />
          {title}
        </h3>
      </div>

      {/* CÁC TRƯỜNG BỘ LỌC */}
      <form
        className="portal-filter-grid"
        onSubmit={(event) => {
          event.preventDefault();

          fields.forEach((field) =>
            onChange(
              field.key,
              draft[field.key] ?? ""
            )
          );
        }}
      >
        {fields.map((field) => (
          <label
            key={field.key}
            className={`portal-filter-field ${
              field.wide
                ? "portal-filter-wide"
                : ""
            }`}
          >
            <span>{field.label}</span>

            {field.kind === "select" ? (
              <select
                value={draft[field.key] ?? ""}
                onChange={(event) =>
                  setDraft((old) => ({
                    ...old,
                    [field.key]: event.target.value,
                  }))
                }
              >
                <option value="">
                  {field.placeholder || "Tất cả"}
                </option>

                {field.options.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <div
                className={`portal-filter-input ${
                  field.kind === "search"
                    ? "portal-search"
                    : ""
                }`}
              >
                {field.kind === "search" && (
                  <Search
                    size={16}
                    aria-hidden="true"
                  />
                )}

                <input
                  type={field.kind}
                  value={draft[field.key] ?? ""}
                  placeholder={field.placeholder}
                  onChange={(event) =>
                    setDraft((old) => ({
                      ...old,
                      [field.key]: event.target.value,
                    }))
                  }
                />
              </div>
            )}
          </label>
        ))}

        {/* NÚT LỌC VÀ ĐẶT LẠI */}
        <div className="portal-filter-actions">
          <button
            type="submit"
            className="portal-apply-button"
          >
            <ListFilter size={16} />
            Lọc
          </button>

          <button
            type="button"
            className="portal-reset-button"
            onClick={() => {
              setDraft({});
              onReset();
            }}
          >
            Đặt lại
          </button>
        </div>
      </form>

      {error && (
        <p
          className="portal-filter-error"
          role="alert"
        >
          {error}
        </p>
      )}

      <div
        className="portal-filter-result"
        aria-live="polite"
      >
        Hiển thị <strong>{resultCount}</strong>
        {" / "}
        {totalCount} {countLabel}
      </div>
    </section>
  );
}