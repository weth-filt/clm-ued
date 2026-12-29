import { useState } from "react";
import { Link } from "react-router-dom";

import { useManager } from
  "../../context/ManagerContext";

import { managerDate } from
  "../../types/manager";

import {
  ManagerPage,
  EmptyRow,
  options,
  includesText,
  localDate,
} from "../../components/manager/ManagerUI";

import FilterBar from "../../components/ui/FilterBar";
import DataTable from "../../components/ui/DataTable";

export default function SystemAuditPage() {
  const { audit } = useManager();

  const [filters, setFilters] = useState<
    Record<string, string>
  >({});

  const invalid = Boolean(
    filters.from &&
    filters.to &&
    filters.from > filters.to
  );

  const rows = audit
    .filter(
      (item) =>
        !invalid &&

        includesText(
          item.actor + " " + item.target,
          filters.search
        ) &&

        (!filters.action ||
          item.action === filters.action) &&

        (!filters.from ||
          localDate(item.date) >= filters.from) &&

        (!filters.to ||
          localDate(item.date) <= filters.to)
    )
    .sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    );

  return (
    <ManagerPage title="Nhật ký vận hành hệ thống">
      <FilterBar
        title="Bộ lọc tra cứu nhật ký"
        fields={[
          {
            key: "search",
            kind: "search",
            label: "Tác nhân / Đối tượng",
            placeholder: "Tên cán bộ hoặc mã...",
            wide: true,
          },
          {
            key: "action",
            kind: "select",
            label: "Loại hành động",
            options: options(
              audit.map((item) => item.action)
            ),
          },
          {
            key: "from",
            kind: "date",
            label: "Từ ngày",
          },
          {
            key: "to",
            kind: "date",
            label: "Đến ngày",
          },
        ]}
        values={filters}
        onChange={(key, value) =>
          setFilters((old) => ({
            ...old,
            [key]: value,
          }))
        }
        onReset={() => setFilters({})}
        error={
          invalid
            ? "Ngày bắt đầu không được lớn hơn ngày kết thúc."
            : ""
        }
        totalCount={audit.length}
        resultCount={rows.length}
        countLabel="bản ghi"
      />

      <DataTable
        variant="shared"
        headers={[
          "Thời gian",
          "Tác nhân",
          "Hành động",
          "Đối tượng",
          "Thao tác",
        ]}
      >
        {rows.map((item) => (
          <tr key={item.id}>
            <td>{managerDate(item.date)}</td>
            <td>{item.actor}</td>
            <td>{item.action}</td>
            <td>{item.target}</td>

            <td>
              <Link
                className="ui-button ui-button-secondary"
                to={
                  "/manager/audit/" +
                  encodeURIComponent(item.id)
                }
              >
                Chi tiết
              </Link>
            </td>
          </tr>
        ))}

        {!rows.length && (
          <EmptyRow count={5} />
        )}
      </DataTable>
    </ManagerPage>
  );
}