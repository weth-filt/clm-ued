import type { ReactNode } from "react";

import BackBar from "../navigation/BackBar";

import { EmptyState } from "../ui/States";

interface ManagerPageProps {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  back?: string;
  label?: string;
}

export function ManagerPage({
  title,
  children,
  actions,
  back = "/manager",
  label,
}: ManagerPageProps) {
  return (
    <>
      <BackBar
        to={back}
        label={label}
        variant="shared"
      >
        {actions}
      </BackBar>

      <h1 className="mg-heading">
        {title}
      </h1>

      {children}
    </>
  );
}

export function EmptyRow({
  count,
}: {
  count: number;
}) {
  return (
    <tr>
      <td colSpan={count}>
        <EmptyState variant="shared" />
      </td>
    </tr>
  );
}

export const options = (values: string[]) =>
  [...new Set(values)].map((value) => ({
    value,
    label: value,
  }));

export function includesText(
  text: string,
  query = ""
) {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .trim();

  return clean(text).includes(clean(query));
}

export function localDate(value: string) {
  return new Date(value).toLocaleDateString(
    "sv-SE",
    {
      timeZone: "Asia/Ho_Chi_Minh",
    }
  );
}