import { useState } from "react";

import {
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  CheckCircle,
  XCircle,
  ClipboardPen,
} from "lucide-react";

import { useApprover } from
  "../../context/ApproverContext";

import type {
  ApprovalResult,
} from "../../types/approver";

import BackBar from
  "../../components/navigation/BackBar";

import Button from
  "../../components/ui/Button";

import StatusBadge from
  "../../components/ui/StatusBadge";

import { EmptyState } from
  "../../components/ui/States";

import ApprovalRecord from
  "../../components/approver/ApprovalRecord";

import ApprovalDecisionModal from
  "../../components/approver/ApprovalDecisionModal";

export default function ApprovalDetailPage() {
  const { id } = useParams();

  const navigate = useNavigate();

  const { contracts, decide } = useApprover();

  const [action, setAction] =
    useState<ApprovalResult | null>(null);

  const contract = contracts.find(
    (item) => item.id === id
  );

  // Không tìm thấy hợp đồng
  if (!contract) {
    return (
      <>
        <BackBar
          to="/approver/pending"
          variant="shared"
        />

        <EmptyState
          variant="shared"
          message="Không tìm thấy hồ sơ."
        />
      </>
    );
  }

  // Không cho duyệt lại hồ sơ đã có quyết định
  if (contract.decision) {
    return (
      <Navigate
        to={`/approver/history/${encodeURIComponent(
          contract.id
        )}`}
        replace
      />
    );
  }

  return (
    <>
      <BackBar
        to="/approver/pending"
        label="Quay lại danh sách chờ duyệt"
        variant="shared"
      >
        <StatusBadge tone="blue">
          {contract.id} · Chỉ đọc
        </StatusBadge>
      </BackBar>

      <h1 className="ap-heading">
        Hồ sơ trình duyệt: {contract.title}
      </h1>

      {/* Nội dung hợp đồng và kết quả thẩm định */}
      <ApprovalRecord contract={contract} />

      {/* Thanh hành động */}
      <div className="ap-action-bar">
        <span>
          Phê duyệt nội bộ không phải ký số
          hợp đồng.
        </span>

        <div className="ap-actions">

          <Button
            tone="danger"
            onClick={() => setAction("rejected")}
          >
            <XCircle size={18} />
            Từ chối
          </Button>

          <Button
            tone="warning"
            onClick={() => setAction("revision")}
          >
            <ClipboardPen size={18} />
            Yêu cầu chỉnh sửa
          </Button>

          <Button
            tone="success"
            onClick={() => setAction("approved")}
          >
            <CheckCircle size={18} />
            Phê duyệt
          </Button>
        </div>
      </div>

      {/* Modal xác nhận quyết định */}
      {action && (
        <ApprovalDecisionModal
          key={action}
          result={action}
          contractId={contract.id}
          onClose={() => setAction(null)}
          onConfirm={(note) => {
            if (
              !decide(
                contract.id,
                action,
                note
              )
            ) {
              return false;
            }

            setAction(null);

            navigate(
              `/approver/history/${encodeURIComponent(
                contract.id
              )}`,
              { replace: true }
            );

            return true;
          }}
        />
      )}
    </>
  );
}