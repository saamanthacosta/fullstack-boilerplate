import * as Tooltip from '@radix-ui/react-tooltip';
import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type BaseTooltipProps = {
  /** Tooltip text. Keep it short and never put essential-only information here. */
  content: ReactNode;
  /** Single interactive child that forwards refs (for example BaseButton). */
  children: ReactElement;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  delayDuration?: number;
  className?: string;
};

/**
 * Accessible tooltip backed by Radix Tooltip.
 *
 * Self-contained provider so callers need no setup. Opens on hover and
 * keyboard focus, closes on Escape/blur, and keeps content out of the layout.
 * The trigger child must be focusable and forward refs; pass an accessible
 * name on the trigger itself (the tooltip is supplemental, not its name).
 */
export const BaseTooltip = forwardRef<HTMLDivElement, BaseTooltipProps>(function BaseTooltip(
  {
    content,
    children,
    side = 'top',
    align = 'center',
    sideOffset = 6,
    delayDuration = 250,
    className,
  },
  ref,
) {
  return (
    <Tooltip.Provider delayDuration={delayDuration}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            ref={ref}
            side={side}
            align={align}
            sideOffset={sideOffset}
            collisionPadding={8}
            className={cn(
              'z-50 max-w-xs rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs leading-normal text-foreground shadow-lg',
              className,
            )}
          >
            {content}
            <Tooltip.Arrow className="fill-surface" width={10} height={5} />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
});
