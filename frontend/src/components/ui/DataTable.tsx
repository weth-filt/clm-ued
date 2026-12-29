import type { ReactNode } from "react";

interface DataTableProps {
  headers: string[];
  children: ReactNode;

  variant?:
    | "creator"
    | "reviewer"
    | "shared";

  className?: string;
}

export function DataTable({
  headers,
  children,
  variant = "creator",
  className = "",
}: DataTableProps) {
  const wrapperClass = {
    creator: "clm-table-wrap",
    reviewer: "rv-table-container",
    shared: "ui-table-container",
  }[variant];

  const tableClass = {
    creator: "clm-table",
    reviewer: "rv-table",
    shared: "ui-table",
  }[variant];

  return (
    <div className={wrapperClass}>
      <table className={`${tableClass} ${className}`}>
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th key={index} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {children}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;