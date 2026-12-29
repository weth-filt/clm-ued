import { useState, useId } from "react";

import Modal from "../ui/Modal";
import Button from "../ui/Button";

import {
  FormField,
  FormActions,
  Textarea,
} from "../ui/FormControls";

import type {
  ApprovalResult,
} from "../../types/approver";

const titles = {
  approved: "Xác nhận phê duyệt nội bộ",
  rejected: "Từ chối hợp đồng",
  revision: "Yêu cầu chỉnh sửa hợp đồng",
};

export default function ApprovalDecisionModal({
  result,
  contractId,
  onClose,
  onConfirm,
}: {
  result: ApprovalResult;
  contractId: string;
  onClose: () => void;
  onConfirm: (note: string) => boolean;
}) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const id = useId();

  const approved = result === "approved";

  return (
    <Modal
      title={titles[result]}
      variant="shared"
      onClose={onClose}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();

          if (!approved && !note.trim()) {
            setError("Vui lòng nhập lý do.");
            return;
          }

          if (!onConfirm(note.trim())) {
            setError(
              "Hồ sơ không còn đủ điều kiện xử lý."
            );
          }
        }}
      >
        <p>
          <strong>Mã hợp đồng: </strong>
          {contractId}
        </p>

        {approved && (
          <p>
            Phê duyệt nội bộ sẽ khóa nội dung
            hồ sơ trong giao diện. Đây không
            phải thao tác ký số.
          </p>
        )}

        <FormField
          label={
            approved
              ? "Ghi chú (không bắt buộc)"
              : "Lý do"
          }
          htmlFor={id}
          required={!approved}
          error={error}
        >
          <Textarea
            id={id}
            value={note}
            rows={5}
            autoFocus
            onChange={(event) => {
              setNote(event.target.value);
              setError("");
            }}
          />
        </FormField>

        <FormActions>
          <Button
            tone="secondary"
            onClick={onClose}
          >
            Hủy
          </Button>

          <Button
            type="submit"
            tone={
              approved
                ? "success"
                : result === "rejected"
                  ? "danger"
                  : "warning"
            }
          >
            Xác nhận
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
}