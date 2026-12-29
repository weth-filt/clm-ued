import {
  Navigate,
  useParams,
} from "react-router-dom";

import { LockKeyhole } from "lucide-react";

import { useApprover } from
  "../../context/ApproverContext";

import {
  APPROVAL_LABELS,
  formatApprovalDate,
} from "../../types/approver";

import BackBar from
  "../../components/navigation/BackBar";

import StatusBadge from
  "../../components/ui/StatusBadge";

import { EmptyState } from
  "../../components/ui/States";

import ApprovalRecord from
  "../../components/approver/ApprovalRecord";

export default function ApprovedContractDetailPage() {
  const { id } = useParams();

  const { contracts } = useApprover();

  const contract = contracts.find(
    (item) => item.id === id
  );

  if (!contract) {
    return (
      <>
        <BackBar
          to="/approver/history"
          variant="shared"
        />

        <EmptyState
          variant="shared"
          message="Không tìm thấy hồ sơ."
        />
      </>
    );
  }

  const decision = contract.decision;

  if (!decision) {
    return (
      <Navigate
        to={`/approver/detail/${encodeURIComponent(
          contract.id
        )}`}
        replace
      />
    );
  }

  const approved =
    decision.result === "approved";

  const tone = approved
    ? "green"
    : decision.result === "rejected"
      ? "red"
      : "yellow";

  return (
    <>
      <BackBar
        to="/approver/history"
        label="Quay lại lịch sử phê duyệt"
        variant="shared"
      >
        <StatusBadge tone={tone}>
          {contract.id} · Chỉ đọc
        </StatusBadge>
      </BackBar>

      <h1 className="ap-heading">
        {APPROVAL_LABELS[decision.result]}:
        {" "}{contract.title}
      </h1>

      <section
        className={`ap-decision ap-decision-${tone}`}
      >
        <h2>
          {approved && (
            <LockKeyhole size={19} />
          )}

          {approved
            ? "Hồ sơ bị khóa sau phê duyệt"
            : APPROVAL_LABELS[decision.result]}
        </h2>

        <p>
          <strong>Người ra quyết định: </strong>
          {decision.actor}
        </p>

        <p>
          <strong>Thời điểm: </strong>
          {formatApprovalDate(decision.date)}
        </p>

        {decision.note && (
          <p>
            <strong>
              {approved ? "Ghi chú: " : "Lý do: "}
            </strong>

            {decision.note}
          </p>
        )}

        {approved && (
          <p>
            Phê duyệt nội bộ không đồng nghĩa
            với ký số hợp đồng.
          </p>
        )}
      </section>

      <ApprovalRecord contract={contract} />
    </>
  );
}