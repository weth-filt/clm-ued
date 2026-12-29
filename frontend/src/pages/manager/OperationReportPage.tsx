import { useState } from "react";

import {
  useManager,
} from "../../context/ManagerContext";

import {
  reportRows,
} from "../../mock/managerData";

import type {
  ReportRow,
} from "../../types/manager";

import {
  ManagerPage,
  EmptyRow,
  options,
} from "../../components/manager/ManagerUI";

import FilterBar from "../../components/ui/FilterBar";
import DataTable from "../../components/ui/DataTable";

const DEFAULT = {
  year: "2026–2027",
};

const percent = (a: number, b: number) =>
  b
    ? ((a * 100) / b).toFixed(1) + "%"
    : "—";

export default function OperationReportPage() {
  const { templates } = useManager();

  const [filters, setFilters] = useState<
    Record<string, string>
  >(DEFAULT);

  const rows = reportRows.filter(
    (r) =>
      (!filters.year ||
        r.year === filters.year) &&
      (!filters.unit ||
        r.unit === filters.unit) &&
      (!filters.template ||
        r.templateId === filters.template)
  );

  const sum = (
    key:
      | "total"
      | "reviewed"
      | "reviewDays"
      | "standard"
      | "expiring"
  ) =>
    rows.reduce(
      (n, r) => n + r[key],
      0
    );

  const metrics = [
    {
      label: "Tổng hồ sơ kỳ báo cáo",
      value: String(sum("total")),
      tone: "blue",
    },
    {
      label: "Thời gian thẩm định trung bình",
      value: sum("reviewed")
        ? (
            sum("reviewDays") /
            sum("reviewed")
          ).toFixed(1) + " ngày"
        : "—",
      tone: "blue",
    },
    {
      label: "Tỷ lệ dùng mẫu chuẩn UED",
      value: percent(
        sum("standard"),
        sum("total")
      ),
      tone: "green",
    },
    {
      label: "Hồ sơ sắp hết hạn (≤ 30 ngày)",
      value: String(sum("expiring")),
      tone: "red",
    },
  ];

  const groups = [
    ...new Set(
      rows.map((r) => r.templateId)
    ),
  ].map((id) => {
    const subset = rows.filter(
      (r) => r.templateId === id
    );

    const total = (
      key: keyof Pick<
        ReportRow,
        | "processing"
        | "approved"
        | "returned"
        | "total"
      >
    ) =>
      subset.reduce(
        (n, r) => n + r[key],
        0
      );

    return {
      id,
      processing: total("processing"),
      approved: total("approved"),
      returned: percent(
        total("returned"),
        total("total")
      ),
    };
  });

  return (
    <ManagerPage
      title="Báo cáo vận hành"
      actions={
        <span>
          Số liệu tổng hợp · Không hiển thị
          nội dung hợp đồng
        </span>
      }
    >
      <FilterBar
        title="Bộ lọc thống kê vận hành"
        fields={[
          {
            key: "year",
            kind: "select",
            label: "Năm học / kỳ báo cáo",
            options: options(
              reportRows.map((r) => r.year)
            ),
          },
          {
            key: "unit",
            kind: "select",
            label: "Đơn vị đề xuất",
            options: options(
              reportRows.map((r) => r.unit)
            ),
          },
          {
            key: "template",
            kind: "select",
            label: "Loại mẫu hợp đồng",
            wide: true,
            options: templates.map((t) => ({
              value: t.id,
              label: t.name,
            })),
          },
        ]}
        values={filters}
        onChange={(key, value) =>
          setFilters((old) => ({
            ...old,
            [key]: value,
          }))
        }
        onReset={() =>
          setFilters({ ...DEFAULT })
        }
        totalCount={reportRows.length}
        resultCount={rows.length}
        countLabel="nhóm dữ liệu"
      />

      <div className="mg-metrics">
        {metrics.map((m) => (
          <div
            className="mg-metric"
            key={m.label}
          >
            <span>{m.label}</span>

            <strong
              className={
                "mg-metric-" + m.tone
              }
            >
              {m.value}
            </strong>
          </div>
        ))}
      </div>

      <h2 className="mg-heading">
        Thống kê vận hành theo nhóm hợp đồng
      </h2>

      <DataTable
        variant="shared"
        headers={[
          "Loại mẫu hợp đồng",
          "Đang xử lý",
          "Đã duyệt nội bộ",
          "Tỷ lệ trả về sửa",
        ]}
      >
        {groups.map((g) => (
          <tr key={g.id}>
            <td>
              {g.id} ·{" "}
              {
                templates.find(
                  (t) => t.id === g.id
                )?.name
              }
            </td>

            <td>{g.processing}</td>

            <td>{g.approved}</td>

            <td>{g.returned}</td>
          </tr>
        ))}

        {!groups.length && (
          <EmptyRow count={4} />
        )}
      </DataTable>
    </ManagerPage>
  );
}