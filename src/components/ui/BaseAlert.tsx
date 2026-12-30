import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { BaseIcon } from './BaseIcon';
import type { IconName } from './icons';

export type BaseAlertTone = 'info' | 'success' | 'warning' | 'danger';

export type BaseAlertProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'className' | 'title'
> & {
  tone?: BaseAlertTone;
  /** Optional short heading. */
  title?: string;
  /** Override the default live-region role (status for info/success, alert for warning/danger). */
  role?: 'status' | 'alert' | 'note';
  /** Optional trailing action area. */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

const TONE_CONFIG: Record<
  BaseAlertTone,
  { icon: IconName; classes: string; defaultRole: 'status' | 'alert' }
> = {
  info: {
    icon: 'Info',
    classes: 'border-info-border bg-info-surface text-info',
    defaultRole: 'status',
  },
  success: {
    icon: 'CircleCheck',
    classes: 'border-success-border bg-success-surface text-success',
    defaultRole: 'status',
  },
  warning: {
    icon: 'TriangleAlert',
    classes: 'border-warning-border bg-warning-surface text-warning',
    defaultRole: 'alert',
  },
  danger: {
    icon: 'CircleAlert',
    classes: 'border-destructive-border bg-destructive-surface text-destructive',
    defaultRole: 'alert',
  },
};

/**
 * Inline feedback panel. The tone colors the icon and title; body copy stays
 * foreground-colored for contrast. Meaning is always carried by text and an
 * icon, never by color alone.
 */
export const BaseAlert = forwardRef<HTMLDivElement, BaseAlertProps>(function BaseAlert(
  { tone = 'info', title, role, action, className, children, ...rest },
  ref,
) {
  const config = TONE_CONFIG[tone];
  return (
    <div
      ref={ref}
      role={role ?? config.defaultRole}
      className={cn('flex items-start gap-3 rounded-lg border p-4', config.classes, className)}
      {...rest}
    >
      <BaseIcon name={config.icon} size="md" className="mt-0.5" />
      <div className="min-w-0 flex-1">
        {title ? <p className="text-sm font-semibold text-current">{title}</p> : null}
        <div className={cn('text-sm leading-relaxed text-foreground', title && 'mt-0.5')}>
          {children}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
});
