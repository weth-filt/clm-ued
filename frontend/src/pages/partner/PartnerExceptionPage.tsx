import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  usePartner,
} from "../../context/PartnerContext";

import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";

import type {
  SharedContract,
} from "../../types/partner";

import {
  partnerPath,
} from "../../components/partner/PartnerUI";

export default function PartnerExceptionPage({
  contract,
  onClose,
}: {
  contract: SharedContract;
  onClose: () => void;
}) {
  const { submitRequest } = usePartner();

  const navigate = useNavigate();

  const [clause, setClause] = useState(
    contract.clauses[0]?.id ?? ""
  );

  const [proposal, setProposal] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  return (
    <Modal
      variant="shared"
      title="Đề nghị thay đổi điều khoản"
      onClose={onClose}
    >
      <form
        className="pt-form"
        onSubmit={(e) => {
          e.preventDefault();

          const receipt = submitRequest(
            contract.id,
            clause,
            proposal,
            reason
          );

          if (!receipt) {
            setError(
              "Không thể gửi đề nghị. Hãy kiểm tra nội dung và quyền truy cập."
            );

            return;
          }

          onClose();

          navigate(
            partnerPath(contract.id) +
              "/success"
          );
        }}
      >
        <label>
          Điều khoản đề nghị

          <select
            className="ui-input"
            required
            value={clause}
            onChange={(e) =>
              setClause(e.target.value)
            }
          >
            {contract.clauses.map((c) => (
              <option
                key={c.id}
                value={c.id}
              >
                Điều {c.id}. {c.title}
              </option>
            ))}
          </select>
        </label>

        <label>
          Nội dung đề nghị

          <textarea
            className="ui-input ui-textarea"
            required
            value={proposal}
            onChange={(e) =>
              setProposal(e.target.value)
            }
          />
        </label>

        <label>
          Lý do đề nghị

          <textarea
            className="ui-input ui-textarea"
            required
            value={reason}
            onChange={(e) =>
              setReason(e.target.value)
            }
          />
        </label>

        <p className="pt-note">
          Đề nghị không tự thay đổi nội dung
          dự thảo. UED sẽ xem xét và phản hồi.
        </p>

        {error && (
          <p
            role="alert"
            className="pt-error"
          >
            {error}
          </p>
        )}

        <div className="ui-form-actions">
          <Button
            tone="secondary"
            onClick={onClose}
          >
            Hủy
          </Button>

          <Button type="submit">
            Gửi đề nghị
          </Button>
        </div>
      </form>
    </Modal>
  );
}