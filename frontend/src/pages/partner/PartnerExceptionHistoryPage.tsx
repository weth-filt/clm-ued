import { useState } from "react";
import { Navigate } from "react-router-dom";

import { usePartner } from "../../context/PartnerContext";

import {
  PartnerPage,
  partnerPath,
  partnerDate,
} from "../../components/partner/PartnerUI";

import FilterBar from "../../components/ui/FilterBar";
import DataTable from "../../components/ui/DataTable";
import StatusBadge from "../../components/ui/StatusBadge";

import { EmptyState } from "../../components/ui/States";

export default function PartnerExceptionHistoryPage() {
  const { contract, requests } = usePartner();

  const [filters, setFilters] = useState<Record<string, string>>({});

  if (!contract) {
    return <Navigate to='/partner/verify' replace />;
  }

  const rows = requests.filter(
    (r) =>
      (r.clauseId + " " + r.proposal)
        .toLowerCase()
        .includes((filters.search ?? "").trim().toLowerCase()) &&
      (!filters.status || r.status === filters.status),
  );

  return (
    <PartnerPage
      title='Lịch sử đề nghị thay đổi điều khoản đã gửi'
      back={partnerPath(contract.id)}>
      <FilterBar
        title='Bộ lọc đề nghị'
        fields={[
          {
            key: "search",
            kind: "search",
            label: "Tìm kiếm đề nghị",
            wide: true,
          },
          {
            key: "status",
            kind: "select",
            label: "Trạng thái phản hồi",
            options: [
              {
                value: "pending",
                label: "Đang xem xét",
              },
              {
                value: "received",
                label: "Đã tiếp nhận",
              },
            ],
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
        totalCount={requests.length}
        resultCount={rows.length}
        countLabel='đề nghị'
      />

      <DataTable
        variant='shared'
        headers={[
          "Mã hợp đồng",
          "Điều khoản đề nghị",
          "Ngày gửi",
          "Trạng thái phản hồi",
          "Ghi chú phản hồi từ UED",
        ]}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td>{r.contractId}</td>

            <td>
              <strong>Điều {r.clauseId}</strong>

              <div>{r.proposal}</div>

              <small>Lý do: {r.reason}</small>
            </td>

            <td>{partnerDate(r.date)}</td>

            <td>
              <StatusBadge tone={r.status === "pending" ? "yellow" : "green"}>
                {r.status === "pending" ? "Đang xem xét" : "Đã tiếp nhận"}
              </StatusBadge>
            </td>

            <td>{r.response}</td>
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
    </PartnerPage>
  );
}
