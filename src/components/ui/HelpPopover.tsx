import * as React from 'react';
import * as Popover from '@radix-ui/react-popover';
import { CircleHelp, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface HelpPopoverProps {
  title: string;
  children: React.ReactNode;
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
  label?: string;
}

export function HelpPopover({
  title,
  children,
  align = 'center',
  side = 'bottom',
  className,
  label,
}: HelpPopoverProps) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={`Hướng dẫn: ${title}`}
          title={`Xem giải thích: ${title}`}
          className={cn(
            'inline-flex items-center gap-1 rounded-full border border-line bg-subtle/70 text-ink-secondary transition-colors hover:border-primary/50 hover:bg-primary-subtle hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer align-middle',
            label ? 'px-2 py-0.5 text-[11px] font-medium' : 'h-5 w-5 justify-center',
            className,
          )}
        >
          <CircleHelp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {label && <span>{label}</span>}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align={align}
          side={side}
          sideOffset={8}
          collisionPadding={12}
          className="z-50 w-[320px] max-w-[90vw] rounded-xl border border-line bg-surface p-3.5 text-xs text-ink shadow-xl focus:outline-none"
        >
          <div className="flex items-start justify-between gap-2 border-b border-line pb-2">
            <p className="flex items-center gap-1.5 font-semibold text-ink">
              <CircleHelp className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>{title}</span>
            </p>
            <Popover.Close asChild>
              <button
                type="button"
                aria-label="Đóng hướng dẫn"
                className="rounded p-0.5 text-ink-muted hover:bg-subtle hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </Popover.Close>
          </div>
          <div className="mt-2.5 space-y-1.5 leading-relaxed text-ink-secondary">{children}</div>
          <Popover.Arrow className="fill-line" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
