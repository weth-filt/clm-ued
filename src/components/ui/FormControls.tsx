import * as React from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  label,
  htmlFor,
  required,
  hint,
  error,
  badge,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="text-xs font-medium text-ink">
          {label}
          {required && <span className="ml-0.5 text-red-600 dark:text-red-400">*</span>}
        </label>
        {badge}
      </div>
      {children}
      {error ? (
        <p role="alert" className="flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }
>(({ className, hasError, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'h-9.5 w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-muted transition-colors',
      'disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-secondary',
      hasError
        ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20'
        : 'border-line-strong focus:border-primary focus:ring-2 focus:ring-primary/15',
      className,
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }
>(({ className, hasError, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'min-h-[84px] w-full rounded-lg border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted transition-colors',
      'disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-secondary',
      hasError
        ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20'
        : 'border-line-strong focus:border-primary focus:ring-2 focus:ring-primary/15',
      className,
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const SelectInput = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }
>(({ className, hasError, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'h-9.5 w-full rounded-lg border bg-surface px-3 text-sm text-ink transition-colors',
      'disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-secondary',
      hasError
        ? 'border-red-500 focus:border-red-600'
        : 'border-line-strong focus:border-primary focus:ring-2 focus:ring-primary/15',
      className,
    )}
    {...props}
  >
    {children}
  </select>
));
SelectInput.displayName = 'SelectInput';
