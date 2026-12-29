import { useState } from "react";
import { Link } from "react-router-dom";
import { FilePenLine } from "lucide-react";

import { usePartner } from "../../context/PartnerContext";

import FilterBar from "../../components/ui/FilterBar";
import DataTable from "../../components/ui/DataTable";

import { EmptyState } from "../../components/ui/States";

import { PartnerStatus, partnerPath } from "../../components/partner/PartnerUI";

import { PARTNER_STATUS } from "../../types/partner";

export default function SharedContractsPage() {
  const { contract } = usePartner();

  const [filters, setFilters] = useState<Record<string, string>>({});

  const rows =
    contract ?
      [contract].filter(
        (c) =>
          (c.id + " " + c.title)
            .toLowerCase()
            .includes((filters.search ?? "").trim().toLowerCase()) &&
          (!filters.status || c.status === filters.status),
      )
    : [];

  return (
    <>
      <h1 className='pt-title'>Hợp đồng được mời tham gia</h1>

      <p>
        Chỉ hiển thị hồ sơ được UED chia sẻ trực tiếp cho phiên truy cập này.
      </p>

      <FilterBar
        title='Bộ lọc hợp đồng được chia sẻ'
        fields={[
          {
            key: "search",
            kind: "search",
            label: "Tìm kiếm hợp đồng",
            wide: true,
            placeholder: "Mã hoặc tên hợp đồng...",
          },
          {
            key: "status",
            kind: "select",
            label: "Trạng thái xử lý",
            options: Object.entries(PARTNER_STATUS).map(([value, label]) => ({
              value,
              label,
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
        onReset={() => setFilters({})}
        totalCount={contract ? 1 : 0}
        resultCount={rows.length}
      />

      <h2 className='pt-heading'>Danh sách hợp đồng được chia sẻ</h2>

      <DataTable
        variant='shared'
        headers={[
          "Mã hợp đồng",
          "Tên hợp đồng",
          "Đơn vị đầu mối UED",
          "Trạng thái xử lý",
          "Thao tác",
        ]}>
        {rows.map((c) => (
          <tr key={c.id}>
            <td>{c.id}</td>

            <td>{c.title}</td>

            <td>{c.unit}</td>

            <td>
              <PartnerStatus contract={c} />
            </td>

            <td>
              <div className='pt-actions'>
                <Link
                  className='ui-button ui-button-primary'
                  to={partnerPath(c.id) + "/edit"}>
                  <FilePenLine size={17} />
                  Bổ sung &amp; Theo dõi
                </Link>

                <Link
                  className='ui-button ui-button-secondary'
                  to={partnerPath(c.id)}>
                  Xem chi tiết
                </Link>
              </div>
            </td>
          </tr>
        ))}

        {!rows.length && (
          <tr>
            <td colSpan={5}>
              <EmptyState variant='shared' />
            </td>
          </tr>
        )}
      </DataTable>
    </>
  );
}
