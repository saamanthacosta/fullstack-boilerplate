import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type BaseBadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
export type BaseBadgeSize = 'sm' | 'md';

export type BaseBadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'className'> & {
  tone?: BaseBadgeTone;
  size?: BaseBadgeSize;
  /** Show a leading status dot. Pair with meaningful text; never color alone. */
  dot?: boolean;
  className?: string;
  children: ReactNode;
};

const TONE_CLASSES: Record<BaseBadgeTone, string> = {
  neutral: 'border-border bg-surface-muted text-foreground',
  primary: 'border-transparent bg-accent text-accent-foreground',
  success: 'border-success-border bg-success-surface text-success',
  warning: 'border-warning-border bg-warning-surface text-warning',
  danger: 'border-destructive-border bg-destructive-surface text-destructive',
  info: 'border-info-border bg-info-surface text-info',
};

const SIZE_CLASSES: Record<BaseBadgeSize, string> = {
  sm: 'min-h-5 px-2 py-0.5 text-xs',
  md: 'min-h-6 px-2.5 py-1 text-xs',
};

/** Compact status/label pill using tone tokens. Text carries the meaning. */
export const BaseBadge = forwardRef<HTMLSpanElement, BaseBadgeProps>(function BaseBadge(
  { tone = 'neutral', size = 'sm', dot = false, className, children, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-full border font-medium leading-tight whitespace-normal break-words',
        TONE_CLASSES[tone],
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    >
      {dot ? (
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      ) : null}
      {children}
    </span>
  );
});
