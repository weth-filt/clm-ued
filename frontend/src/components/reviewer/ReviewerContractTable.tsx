import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

import {
  useReviewer,
  isPending,
} from "../../context/ReviewerContext";

import type {
  ReviewContract,
} from "../../types/reviewer";

import {
  REVIEW_STATUS_LABELS,
} from "../../constants/contractStatus";

import DataTable from "../ui/DataTable";

import FilterBar, {
  type FilterField,
  type FilterOption,
} from "../ui/FilterBar";

import {
  BackBar,
  PageHeading,
  StatusBadge,
  EmptyState,
} from "./ReviewerUI";

type TableMode =
  | "pending"
  | "exceptions"
  | "history";

type Column = {
  header: string;
  render: (item: ReviewContract) => ReactNode;
};

const titles: Record<TableMode, string> = {
  pending: "Danh sách hợp đồng chờ thẩm định",

  exceptions:
    "Danh sách yêu cầu thay đổi điều khoản và ngoại lệ",

  history: "Lịch sử hồ sơ đã thẩm định",
};

// Chuyển dữ liệu thành danh sách lựa chọn
function makeOptions(
  values: Array<string | undefined>
): FilterOption[] {
  return [...new Set(
    values.filter(
      (value): value is string => Boolean(value)
    )
  )]
    .sort((a, b) => a.localeCompare(b, "vi"))
    .map((value) => ({
      value,
      label: value,
    }));
}

// Hỗ trợ tìm kiếm tiếng Việt không dấu
function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

// Chuyển ngày dd/mm/yyyy thành yyyy-mm-dd
function toISODate(value?: string) {
  if (!value) return "";

  const match =
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);

  if (match) {
    const [, day, month, year] = match;

    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  return /^\d{4}-\d{2}-\d{2}/.test(value)
    ? value.slice(0, 10)
    : "";
}

const commonColumns: Column[] = [
  {
    header: "Mã hợp đồng",

    render: (item) => (
      <span className="rv-contract-code">
        {item.id}
      </span>
    ),
  },

  {
    header: "Tên hợp đồng",
    render: (item) => item.title,
  },
];

const columnsByMode: Record<TableMode, Column[]> = {
  pending: [
    {
      header: "Loại hợp đồng",
      render: (item) => item.type,
    },

    {
      header: "Người tạo",
      render: (item) => item.creator,
    },

    {
      header: "Đơn vị",
      render: (item) => item.unit,
    },

    {
      header: "Ngày tiếp nhận",
      render: (item) => item.received,
    },

    {
      header: "Trạng thái",

      render: (item) => (
        <StatusBadge status={item.status} />
      ),
    },
  ],

  exceptions: [
    {
      header: "Loại ngoại lệ",

      render: (item) => (
        <span className="rv-badge rv-badge-pending">
          {item.exception?.kind}
        </span>
      ),
    },

    {
      header: "Đơn vị đề xuất",
      render: (item) => item.unit,
    },

    {
      header: "Ngày tiếp nhận",
      render: (item) => item.received,
    },
  ],

  history: [
    {
      header: "Đơn vị",
      render: (item) => item.unit,
    },

    {
      header: "Ngày hoàn tất",

      render: (item) =>
        item.review?.completedAt || "—",
    },

    {
      header: "Kết quả thẩm định",

      render: (item) => (
        <StatusBadge status={item.status} />
      ),
    },
  ],
};

export default function ReviewerContractTable({
  mode,
}: {
  mode: TableMode;
}) {
  const { contracts } = useReviewer();

  const [filters, setFilters] =
    useState<Record<string, string>>({});

  // Danh sách theo nghiệp vụ hiện tại
  const data = contracts.filter((item) => {
    if (mode === "history") {
      return !isPending(item);
    }

    if (mode === "exceptions") {
      return (
        isPending(item) &&
        Boolean(item.exception)
      );
    }

    return isPending(item);
  });

  // Cấu hình bộ lọc
  const fields: FilterField[] = [
    {
      key: "search",
      kind: "search",
      label: "Tìm kiếm",
      placeholder: "Nhập mã hoặc tên hợp đồng...",
      wide: true,
    },

    {
      key: "type",
      kind: "select",
      label: "Loại hợp đồng",
      options: makeOptions(
        data.map((item) => item.type)
      ),
    },

    {
      key: "unit",
      kind: "select",
      label: "Đơn vị",
      options: makeOptions(
        data.map((item) => item.unit)
      ),
    },
  ];

  if (mode === "exceptions") {
    fields.push({
      key: "exception",
      kind: "select",
      label: "Loại ngoại lệ",

      options: makeOptions(
        data.map((item) => item.exception?.kind)
      ),
    });
  } else {
    fields.push({
      key: "status",
      kind: "select",

      label:
        mode === "history"
          ? "Kết quả thẩm định"
          : "Trạng thái",

      options: [
        ...new Set(data.map((item) => item.status)),
      ].map((status) => ({
        value: status,
        label: REVIEW_STATUS_LABELS[status],
      })),
    });
  }

  fields.push(
    {
      key: "from",
      kind: "date",
      label:
        mode === "history"
          ? "Hoàn tất từ ngày"
          : "Tiếp nhận từ ngày",
    },

    {
      key: "to",
      kind: "date",
      label: "Đến ngày",
    }
  );

  const invalidRange = Boolean(
    filters.from &&
    filters.to &&
    filters.from > filters.to
  );

  // Xử lý điều kiện lọc
  const rows = data.filter((item) => {
    if (invalidRange) return false;

    const search = normalizeText(
      filters.search?.trim() || ""
    );

    const searchableText = normalizeText(
      `${item.id} ${item.title} ${item.creator} ${item.unit}`
    );

    const date = toISODate(
      mode === "history"
        ? item.review?.completedAt
        : item.received
    );

    return (
      (!search || searchableText.includes(search)) &&

      (!filters.type ||
        item.type === filters.type) &&

      (!filters.unit ||
        item.unit === filters.unit) &&

      (mode === "exceptions" ||
        !filters.status ||
        item.status === filters.status) &&

      (mode !== "exceptions" ||
        !filters.exception ||
        item.exception?.kind === filters.exception) &&

      (!filters.from ||
        Boolean(date && date >= filters.from)) &&

      (!filters.to ||
        Boolean(date && date <= filters.to))
    );
  });

  const columns = [
    ...commonColumns,
    ...columnsByMode[mode],
  ];

  const actionLabel = {
    pending: "Thẩm định",
    exceptions: "Thẩm định ngoại lệ",
    history: "Xem lại",
  }[mode];

  return (
    <>
      <BackBar>
        <span>Tổng số: {data.length} hồ sơ</span>
      </BackBar>

      <PageHeading>
        {titles[mode]}
      </PageHeading>

      <FilterBar
        fields={fields}
        values={filters}
        totalCount={data.length}
        resultCount={rows.length}
        error={
          invalidRange
            ? "Ngày bắt đầu không được lớn hơn ngày kết thúc."
            : ""
        }
        onChange={(key, value) =>
          setFilters((previous) => ({
            ...previous,
            [key]: value,
          }))
        }
        onReset={() => setFilters({})}
      />

      <DataTable
        variant="reviewer"
        headers={[
          ...columns.map((column) => column.header),
          "Thao tác",
        ]}
      >
        {rows.map((item) => (
          <tr key={item.id}>
            {columns.map((column) => (
              <td key={column.header}>
                {column.render(item)}
              </td>
            ))}

            <td>
              <Link
                to={`/reviewer/${
                  mode === "exceptions"
                    ? "exceptions"
                    : "detail"
                }/${encodeURIComponent(item.id)}`}
                className={`rv-btn rv-btn-${
                  mode === "exceptions"
                    ? "primary"
                    : "outline"
                } rv-btn-small`}
              >
                {actionLabel}
              </Link>
            </td>
          </tr>
        ))}

        {!rows.length && (
          <tr>
            <td colSpan={columns.length + 1}>
              <EmptyState />
            </td>
          </tr>
        )}
      </DataTable>
    </>
  );
}