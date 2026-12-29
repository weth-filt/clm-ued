import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Eye, PencilLine } from "lucide-react";

import { useCreatorDemo } from "../../context/CreatorDemoContext";

import {
  Toolbar,
  Panel,
  Table,
  Status,
  Empty,
} from "../../components/clm/CreatorUI";

// Bộ lọc dùng chung cho các vai trò
import FilterBar, {
  type FilterField,
} from "../../components/ui/FilterBar";

import {
  templates,
  DEPARTMENT,
} from "../../mock/creatorData";

import {
  CREATOR_STATUSES,
} from "../../constants/contractStatus";

import {
  canEdit,
  contractPath,
  formatDate,
  isLocked,
} from "../../utils/creatorHelpers";

// Giá trị mặc định của bộ lọc
const DEFAULT_FILTERS: Record<string, string> = {
  search: "",
  type: "",
  status: "",
  unit: DEPARTMENT,
  year: "",
};

export default function CreatorContractListPage() {
  const { contracts } = useCreatorDemo();

  const [filters, setFilters] =
    useState<Record<string, string>>({
      ...DEFAULT_FILTERS,
    });

  // Giới hạn dữ liệu mẫu theo đơn vị
  const data = contracts.filter(
    (item) => item.department === DEPARTMENT
  );

  // Danh sách loại hợp đồng
  const contractTypes = [
    ...new Set([
      ...templates.map((item) => item.type),
      "Mẫu đối tác",
    ]),
  ];

  // Danh sách năm tạo hợp đồng
  const years = [
    ...new Set(
      data.map((item) => item.created.slice(0, 4))
    ),
  ].sort((a, b) => b.localeCompare(a));

  // Cấu hình các trường bộ lọc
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
      options: contractTypes.map((type) => ({
        value: type,
        label: type,
      })),
    },
    {
      key: "status",
      kind: "select",
      label: "Trạng thái",
      options: CREATOR_STATUSES.map((status) => ({
        value: status,
        label: status,
      })),
    },
    {
      key: "unit",
      kind: "select",
      label: "Đơn vị",
      options: [
        {
          value: DEPARTMENT,
          label: DEPARTMENT,
        },
      ],
    },
    {
      key: "year",
      kind: "select",
      label: "Thời gian tạo",
      options: years.map((year) => ({
        value: year,
        label: `Năm ${year}`,
      })),
    },
  ];

  // Hỗ trợ tìm kiếm tiếng Việt không dấu
  function normalizeText(value: string) {
    return value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d");
  }

  // Xử lý lọc dữ liệu
  const rows = data.filter((item) => {
    const search = normalizeText(
      filters.search?.trim() || ""
    );

    const searchableText = normalizeText(
      `${item.id} ${item.title}`
    );

    return (
      (!search || searchableText.includes(search)) &&

      (!filters.type ||
        item.type === filters.type) &&

      (!filters.status ||
        item.status === filters.status) &&

      (!filters.unit ||
        item.department === filters.unit) &&

      (!filters.year ||
        item.created.startsWith(filters.year))
    );
  });

  // Thay đổi giá trị bộ lọc
  function handleFilterChange(
    key: string,
    value: string
  ) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  // Đặt lại bộ lọc
  function handleResetFilters() {
    setFilters({
      ...DEFAULT_FILTERS,
    });
  }

  return (
    <>
      {/* Thanh điều hướng */}
      <Toolbar>
        <Link
          className="clm-btn clm-primary"
          to="/creator/templates"
        >
          <Plus size={16} />
          Tạo hợp đồng mới
        </Link>
      </Toolbar>

      <Panel title="Danh sách hợp đồng của tôi">

        {/* Bộ lọc dùng chung */}
        <FilterBar
          fields={fields}
          values={filters}
          totalCount={data.length}
          resultCount={rows.length}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        {/* Bảng danh sách hợp đồng */}
        {rows.length > 0 ? (
          <Table
            headers={[
              "STT",
              "Mã hợp đồng",
              "Tên hợp đồng",
              "Loại hợp đồng",
              "Thời hạn",
              "Trạng thái",
              "Thao tác",
            ]}
          >
            {rows.map((contract, index) => (
              <tr key={contract.id}>

                <td>{index + 1}</td>

                <td className="clm-mono">
                  {contract.id}
                </td>

                <td>
                  <Link
                    className="clm-text-link"
                    to={contractPath(contract.id)}
                  >
                    {contract.title}
                  </Link>
                </td>

                <td>{contract.type}</td>

                <td>
                  {formatDate(contract.start)}
                  {" – "}
                  {formatDate(contract.end)}
                </td>

                <td>
                  <Status status={contract.status} />

                  {isLocked(contract) && (
                    <small>Hồ sơ bị khóa</small>
                  )}
                </td>

                <td>
                  <Link
                    className="clm-btn"
                    to={
                      contractPath(contract.id) +
                      (canEdit(contract) ? "/edit" : "")
                    }
                  >
                    {canEdit(contract) ? (
                      <>
                        <PencilLine size={14} />
                        Chỉnh sửa
                      </>
                    ) : (
                      <>
                        <Eye size={14} />
                        Xem hồ sơ
                      </>
                    )}
                  </Link>
                </td>

              </tr>
            ))}
          </Table>
        ) : (
          <Empty message="Không tìm thấy hợp đồng phù hợp." />
        )}
      </Panel>
    </>
  );
}