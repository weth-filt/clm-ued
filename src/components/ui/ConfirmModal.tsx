import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField, Textarea } from '@/components/ui/FormControls';

export interface ConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  confirmVariant?: 'primary' | 'danger' | 'success' | 'warning';
  requireReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  defaultReason?: string;
  onConfirm: (reason: string) => void;
  extraContent?: React.ReactNode;
}

export function ConfirmModal({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  confirmVariant = 'primary',
  requireReason = false,
  reasonLabel = 'Lý do / Ý kiến xử lý',
  reasonPlaceholder = 'Nhập rõ căn cứ, nội dung yêu cầu hoặc lý do quyết định...',
  defaultReason = '',
  onConfirm,
  extraContent,
}: ConfirmModalProps) {
  const [reason, setReason] = React.useState(defaultReason);
  const [error, setError] = React.useState<string | undefined>();

  React.useEffect(() => {
    if (open) {
      setReason(defaultReason);
      setError(undefined);
    }
  }, [open, defaultReason]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (requireReason && reason.trim().length < 8) {
      setError('Vui lòng nhập lý do chi tiết (tối thiểu 8 ký tự) để lưu vết nhật ký hệ thống.');
      return;
    }
    onConfirm(reason.trim());
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px]" />
        <Dialog.Content
          aria-describedby="confirm-modal-desc"
          className="fixed top-1/2 left-1/2 z-50 w-[94vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line bg-surface p-6 shadow-2xl focus:outline-none"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div
                className={
                  confirmVariant === 'danger'
                    ? 'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                    : confirmVariant === 'warning'
                      ? 'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                      : 'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-primary'
                }
              >
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <Dialog.Title className="text-base font-semibold text-ink">{title}</Dialog.Title>
                <Dialog.Description id="confirm-modal-desc" className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  {description}
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Đóng hộp thoại"
                className="rounded-md p-1 text-ink-muted hover:bg-subtle hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {extraContent}
            {requireReason && (
              <FormField label={reasonLabel} htmlFor="confirm-reason" required error={error}>
                <Textarea
                  id="confirm-reason"
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value);
                    if (error) setError(undefined);
                  }}
                  placeholder={reasonPlaceholder}
                  hasError={Boolean(error)}
                  rows={3}
                />
              </FormField>
            )}

            <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
              <Dialog.Close asChild>
                <Button variant="outline">Hủy bỏ</Button>
              </Dialog.Close>
              <Button type="submit" variant={confirmVariant}>
                {confirmLabel}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
