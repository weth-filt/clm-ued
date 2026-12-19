import * as React from 'react';
import {
  Archive,
  CheckCircle2,
  Clock,
  FileEdit,
  FileSignature,
  PlayCircle,
  RotateCcw,
  ShieldAlert,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { STATUS_META } from '@/mock/data';
import type { ContractStatus, ObligationStatus, PriorityLevel } from '@/types/clm';
import { cn } from '@/utils/cn';

const STATUS_ICON_MAP: Record<ContractStatus, React.ComponentType<{ className?: string }>> = {
  draft: FileEdit,
  waiting_partner: UserCheck,
  pending_review: Clock,
  needs_revision: RotateCcw,
  pending_approval: ShieldAlert,
  approved: CheckCircle2,
  signed: FileSignature,
  in_progress: PlayCircle,
  rejected: XCircle,
  liquidated: Archive,
};

export function StatusBadge({
  status,
  size = 'md',
  className,
}: {
  status: ContractStatus;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const meta = STATUS_META[status];
  const Icon = STATUS_ICON_MAP[status];
  const p = meta.cssVarPrefix;

  return (
    <span
      style={{
        backgroundColor: `var(--st-${p}-bg)`,
        color: `var(--st-${p}-fg)`,
        borderColor: `var(--st-${p}-bd)`,
      }}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs',
        className,
      )}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  const map: Record<PriorityLevel, { label: string; cls: string }> = {
    normal: {
      label: 'Thường',
      cls: 'bg-subtle text-ink-secondary border-line',
    },
    high: {
      label: 'Ưu tiên cao',
      cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    },
    urgent: {
      label: 'Khẩn',
      cls: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
    },
  };
  const cfg = map[priority];
  return (
    <span className={cn('inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium', cfg.cls)}>
      {cfg.label}
    </span>
  );
}

export function ObligationStatusBadge({ status }: { status: ObligationStatus }) {
  const map: Record<ObligationStatus, { label: string; cls: string }> = {
    upcoming: {
      label: 'Sắp tới',
      cls: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
    },
    due_soon: {
      label: 'Sắp đến hạn',
      cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    },
    overdue: {
      label: 'Quá hạn',
      cls: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
    },
    completed: {
      label: 'Đã hoàn tất',
      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    },
  };
  const cfg = map[status];
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium', cfg.cls)}>
      {cfg.label}
    </span>
  );
}
