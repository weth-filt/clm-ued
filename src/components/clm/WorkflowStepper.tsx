import { Check, Clock, Lock, RotateCcw, XCircle } from 'lucide-react';
import { STATUS_META } from '@/mock/data';
import type { Contract, ContractStatus } from '@/types/clm';
import { cn } from '@/utils/cn';
import { formatDateTimeVi } from '@/utils/format';

const WORKFLOW_STAGES: { key: string; label: string; statuses: ContractStatus[] }[] = [
  { key: 'draft_partner', label: 'Nháp / Chờ đối tác', statuses: ['draft', 'waiting_partner'] },
  { key: 'review', label: 'Chờ thẩm định', statuses: ['pending_review'] },
  { key: 'revision', label: 'Cần chỉnh sửa', statuses: ['needs_revision'] },
  { key: 'approval', label: 'Chờ duyệt', statuses: ['pending_approval'] },
  { key: 'decision', label: 'Đã duyệt / Từ chối', statuses: ['approved', 'rejected'] },
  { key: 'signed', label: 'Chờ ký / Đã ký', statuses: ['signed'] },
  { key: 'active', label: 'Đang thực hiện', statuses: ['in_progress'] },
  { key: 'archived', label: 'Thanh lý / Lưu trữ', statuses: ['liquidated'] },
];

export function WorkflowStepper({
  contract,
  compact = false,
}: {
  contract: Contract;
  compact?: boolean;
}) {
  const currentStepIdx = STATUS_META[contract.status].stepIndex;
  const isRejected = contract.status === 'rejected';
  const isRevision = contract.status === 'needs_revision';

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto pb-2">
        <ol className="flex min-w-[720px] items-start justify-between gap-2">
          {WORKFLOW_STAGES.map((stage, idx) => {
            const isCurrent = stage.statuses.includes(contract.status);
            // Revision step (idx 2) is skipped visually if contract already passed to approval+ without stopping there
            const isSkippedRevision = idx === 2 && currentStepIdx > 2 && !isRevision;
            const isCompleted = !isRejected && idx < currentStepIdx && !isSkippedRevision;
            const isRejectedStage = isRejected && idx === 4;

            return (
              <li key={stage.key} className="relative flex flex-1 flex-col items-center text-center">
                {idx > 0 && (
                  <div
                    aria-hidden="true"
                    className={cn(
                      'absolute top-3.5 right-1/2 h-0.5 w-full -translate-y-1/2',
                      isCompleted || isCurrent
                        ? isRejectedStage
                          ? 'bg-red-500'
                          : 'bg-primary'
                        : 'bg-line',
                    )}
                  />
                )}
                <div
                  className={cn(
                    'relative z-10 flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold tabular-nums transition-colors',
                    isRejectedStage && 'border-red-600 bg-red-600 text-white',
                    isCurrent && !isRejectedStage && isRevision && 'border-orange-600 bg-orange-600 text-white',
                    isCurrent && !isRejectedStage && !isRevision && 'border-primary bg-primary text-primary-foreground ring-4 ring-primary/15',
                    isCompleted && 'border-emerald-600 bg-emerald-600 text-white',
                    isSkippedRevision && 'border-line bg-subtle text-ink-muted',
                    !isCurrent && !isCompleted && !isRejectedStage && !isSkippedRevision && 'border-line-strong bg-surface text-ink-muted',
                  )}
                >
                  {isRejectedStage ? (
                    <XCircle className="h-4 w-4" />
                  ) : isCurrent && isRevision ? (
                    <RotateCcw className="h-3.5 w-3.5" />
                  ) : isCompleted ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    idx + 1
                  )}
                </div>
                <span
                  className={cn(
                    'mt-2 px-1 text-[11px] leading-tight',
                    isCurrent ? 'font-semibold text-ink' : isCompleted ? 'font-medium text-ink-secondary' : 'text-ink-muted',
                  )}
                >
                  {stage.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {!compact && (
        <div className="rounded-lg border border-line bg-subtle/40 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-xs font-semibold text-ink">
              Nhật ký chuyển trạng thái ({contract.timeline.length} mốc)
            </h4>
            <span className="inline-flex items-center gap-1 text-[11px] text-ink-secondary tabular-nums">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Phiên bản hiện hành: <strong className="text-ink">{contract.version}</strong>
            </span>
          </div>
          <ol className="space-y-3">
            {[...contract.timeline].reverse().map((ev) => (
              <li
                key={ev.id}
                className="flex flex-col gap-1 rounded-lg border border-line bg-surface px-3.5 py-2.5 text-xs sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{STATUS_META[ev.toStatus].label}</span>
                    <span className="rounded bg-subtle px-1.5 py-0.5 text-[11px] font-medium text-ink-secondary tabular-nums">
                      {ev.version}
                    </span>
                    <span className="text-ink-secondary">
                      bởi <strong className="font-medium text-ink">{ev.actorName}</strong> ({ev.actorRole})
                    </span>
                  </div>
                  {ev.reason && <p className="text-ink-secondary leading-relaxed">Ghi chú / Lý do: {ev.reason}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-1 text-[11px] text-ink-muted tabular-nums">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {formatDateTimeVi(ev.timestamp)}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
