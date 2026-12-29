import { useState } from "react";
import { Link } from "react-router-dom";

import { Eye } from "lucide-react";

import { useApprover } from "../../context/ApproverContext";

import {
  APPROVAL_LABELS,
  formatApprovalDate,
  formatApprovalValue,
  type ApprovalResult,
  type ApprovalContract,
} from "../../types/approver";

import FilterBar, { type FilterField } from "../ui/FilterBar";

import DataTable from "../ui/DataTable";
import StatusBadge from "../ui/StatusBadge";
import { EmptyState } from "../ui/States";
import BackBar from "../navigation/BackBar";

const tones = {
  pending: "yellow",
  approved: "green",
  rejected: "red",
  revision: "blue",
} as const;

// Hỗ trợ tìm kiếm tiếng Việt không dấu
function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

// Lấy ngày theo nghiệp vụ
function getDate(item: ApprovalContract, history: boolean) {
  return history ? (item.decision?.date ?? "") : item.review.date;
}

// Chuyển ngày về định dạng yyyy-mm-dd
function dateKey(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "" : (
      date.toLocaleDateString("sv-SE", {
        timeZone: "Asia/Ho_Chi_Minh",
      })
    );
}

// Kiểm tra khoảng giá trị hợp đồng
function matchesAmount(value: number | null, range: string) {
  if (!range) return true;

  if (range === "unknown") {
    return value === null;
  }

  if (value === null) return false;

  switch (range) {
    case "zero":
      return value === 0;

    case "low":
      return value > 0 && value < 100000000;

    case "medium":
      return value >= 100000000 && value < 500000000;

    case "high":
      return value >= 500000000;

    default:
      return true;
  }
}

export default function ApprovalContractTable({
  mode,
}: {
  mode: "pending" | "history";
}) {
  const { contracts } = useApprover();

  const [filters, setFilters] = useState<Record<string, string>>({});

  const history = mode === "history";

  // Phân loại dữ liệu theo từng trang
  const data = contracts.filter((item) =>
    history ? Boolean(item.decision) : !item.decision,
  );

  // Cấu hình bộ lọc
  const fields: FilterField[] = [
    {
      key: "search",
      kind: "search",
      label: "Tìm kiếm hợp đồng",
      placeholder: "Nhập mã, tên hợp đồng hoặc đối tác...",
      wide: true,
    },

    {
      key: "unit",
      kind: "select",
      label: "Đơn vị đề xuất",
      placeholder: "Tất cả đơn vị",

      options: [...new Set(data.map((item) => item.unit))]
        .sort((a, b) => a.localeCompare(b, "vi"))
        .map((unit) => ({
          value: unit,
          label: unit,
        })),
    },

    {
      key: "amount",
      kind: "select",
      label: "Giá trị hợp đồng",
      placeholder: "Tất cả mức giá",

      options: [
        {
          value: "zero",
          label: "Không phát sinh chi phí",
        },
        {
          value: "low",
          label: "Dưới 100 triệu đồng",
        },
        {
          value: "medium",
          label: "100 đến dưới 500 triệu đồng",
        },
        {
          value: "high",
          label: "Từ 500 triệu đồng",
        },
        {
          value: "unknown",
          label: "Chưa xác định",
        },
      ],
    },

    {
      key: "from",
      kind: "date",
      label: history ? "Ngày quyết định từ" : "Ngày chuyển duyệt từ",
    },

    {
      key: "to",
      kind: "date",
      label: "Đến ngày",
    },
  ];

  // Bộ lọc bổ sung cho lịch sử phê duyệt
  if (history) {
    fields.push({
      key: "result",
      kind: "select",
      label: "Kết quả phê duyệt",

      options: (["approved", "rejected", "revision"] as ApprovalResult[]).map(
        (result) => ({
          value: result,
          label: APPROVAL_LABELS[result],
        }),
      ),
    });
  }

  // Sắp xếp hồ sơ
  fields.push({
    key: "sort",
    kind: "select",
    label: "Sắp xếp",
    placeholder: "Mới nhất",
    wide: !history,

    options: [
      {
        value: "oldest",
        label: "Cũ nhất",
      },
      {
        value: "value_high",
        label: "Giá trị cao đến thấp",
      },
      {
        value: "value_low",
        label: "Giá trị thấp đến cao",
      },
    ],
  });

  // Kiểm tra khoảng thời gian hợp lệ
  const invalidRange = Boolean(
    filters.from && filters.to && filters.from > filters.to,
  );

  const search = normalize(filters.search?.trim() || "");

  // Xử lý tìm kiếm và bộ lọc
  const rows = data
    .filter((item) => {
      if (invalidRange) return false;

      const text = normalize(`${item.id} ${item.title} ${item.partner}`);

      const date = dateKey(getDate(item, history));

      return (
        text.includes(search) &&
        (!filters.unit || item.unit === filters.unit) &&
        matchesAmount(item.value, filters.amount) &&
        (!filters.result || item.decision?.result === filters.result) &&
        (!filters.from || Boolean(date && date >= filters.from)) &&
        (!filters.to || Boolean(date && date <= filters.to))
      );
    })

    // Xử lý sắp xếp
    .sort((a, b) => {
      if (filters.sort === "value_high" || filters.sort === "value_low") {
        // Giá trị chưa xác định được đưa xuống cuối
        if (a.value === null) {
          return b.value === null ? 0 : 1;
        }

        if (b.value === null) return -1;

        return filters.sort === "value_high" ?
            b.value - a.value
          : a.value - b.value;
      }

      const difference =
        new Date(getDate(b, history)).getTime() -
        new Date(getDate(a, history)).getTime();

      return filters.sort === "oldest" ? -difference : difference;
    });

  // Cấu hình tiêu đề bảng
  const headers =
    history ?
      [
        "Mã hợp đồng",
        "Tên hợp đồng",
        "Đơn vị",
        "Ngày quyết định",
        "Kết quả",
        "Thao tác",
      ]
    : [
        "Mã hợp đồng",
        "Tên hợp đồng",
        "Đơn vị đề xuất",
        "Giá trị (VNĐ)",
        "Kết quả thẩm định",
        "Trạng thái",
        "Thao tác",
      ];

  return (
    <>
      <BackBar to='/approver' variant='shared'>
        <span>Phạm vi: Ban Giám hiệu</span>
      </BackBar>

      <h1 className='ap-heading'>
        {history ?
          "Lịch sử phê duyệt hợp đồng"
        : "Danh sách hợp đồng chờ phê duyệt nội bộ"}
      </h1>

      {/* BỘ LỌC DÙNG CHUNG */}
      <FilterBar
        fields={fields}
        values={filters}
        totalCount={data.length}
        resultCount={rows.length}
        error={
          invalidRange ? "Ngày bắt đầu không được lớn hơn ngày kết thúc." : ""
        }
        onChange={(key, value) =>
          setFilters((previous) => ({
            ...previous,
            [key]: value,
          }))
        }
        onReset={() => setFilters({})}
      />

      {/* BẢNG DANH SÁCH HỢP ĐỒNG */}
      <DataTable headers={headers} variant='shared'>
        {rows.map((item) => {
          const status = item.decision?.result ?? "pending";

          return (
            <tr key={item.id}>
              <td className='ap-code'>{item.id}</td>

              <td>{item.title}</td>

              <td>{item.unit}</td>

              {history ?
                <td>
                  {item.decision && formatApprovalDate(item.decision.date)}
                </td>
              : <>
                  <td className='ap-money'>
                    {formatApprovalValue(item.value)}
                  </td>

                  <td>
                    <StatusBadge tone='green'>
                      Đã hoàn tất thẩm định
                    </StatusBadge>
                  </td>
                </>
              }

              <td>
                <StatusBadge tone={tones[status]}>
                  {APPROVAL_LABELS[status]}
                </StatusBadge>
              </td>

              <td>
                <Link
                  className='ui-button ui-button-secondary'
                  to={`/approver/${
                    history ? "history" : "detail"
                  }/${encodeURIComponent(item.id)}`}>
                  <Eye size={17} />

                  {history ? "Xem hồ sơ" : "Xem & Duyệt"}
                </Link>
              </td>
            </tr>
          );
        })}

        {!rows.length && (
          <tr>
            <td colSpan={headers.length}>
              <EmptyState variant='shared' />
            </td>
          </tr>
        )}
      </DataTable>
    </>
  );
}
