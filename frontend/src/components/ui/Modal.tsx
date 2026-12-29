import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";

import { X } from "lucide-react";

interface ModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;

  open?: boolean;
  wide?: boolean;

  variant?:
    | "creator"
    | "reviewer"
    | "shared";
}

export function Modal({
  title,
  children,
  onClose,
  open = true,
  wide = false,
  variant = "creator",
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, [open]);

  if (!open) return null;

  const variantClass = {
    creator: "clm-dialog",
    reviewer: "rv-modal",
    shared: "ui-dialog",
  }[variant];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={[
        "ui-modal",
        variantClass,
        wide ? "ui-modal-wide clm-dialog-wide" : "",
      ].join(" ")}
      onCancel={(event) => {
        event.preventDefault();

        onClose();
      }}
    >
      <header
        className={
          variant === "reviewer"
            ? "rv-modal-header"
            : "ui-modal-header"
        }
      >
        <h2 id={titleId}>
          {title}
        </h2>

        <button
          type="button"
          className="ui-modal-close"
          onClick={onClose}
          aria-label="Đóng cửa sổ"
          title="Đóng"
        >
          <X size={21} />
        </button>
      </header>

      <div
        className={
          variant === "creator"
            ? "clm-dialog-body"
            : variant === "reviewer"
              ? "rv-modal-body"
              : "ui-modal-body"
        }
      >
        {children}
      </div>
    </dialog>
  );
}

export default Modal;