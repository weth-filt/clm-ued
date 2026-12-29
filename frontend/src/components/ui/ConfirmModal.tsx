import Modal from "./Modal";
import Button from "./Button";

interface ConfirmModalProps {
  open?: boolean;
  title: string;
  message: string;

  onClose: () => void;

  onConfirm:
    () => void | Promise<void>;

  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  loading?: boolean;
}

export function ConfirmModal({
  open = true,
  title,
  message,
  onClose,
  onConfirm,
  confirmText = "Xác nhận",
  cancelText = "Hủy",
  danger = false,
  loading = false,
}: ConfirmModalProps) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      variant="shared"
    >
      <p className="ui-confirm-message">
        {message}
      </p>

      <div className="ui-form-actions">
        <Button
          tone="secondary"
          onClick={onClose}
          disabled={loading}
        >
          {cancelText}
        </Button>

        <Button
          tone={danger ? "danger" : "primary"}
          loading={loading}
          onClick={onConfirm}
        >
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}

export default ConfirmModal;