import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BaseSeparatorOrientation = 'horizontal' | 'vertical';

type BaseSeparatorNativeProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'aria-hidden' | 'aria-orientation' | 'children' | 'className' | 'role' | 'tabIndex'
>;

export type BaseSeparatorProps = BaseSeparatorNativeProps & {
  orientation?: BaseSeparatorOrientation;
  /** Decorative by default. Set `semantic` to expose `role="separator"`. */
  semantic?: boolean;
  className?: string;
};

/** Non-focusable divider. Decorative mode is hidden from assistive technology. */
export const BaseSeparator = forwardRef<HTMLDivElement, BaseSeparatorProps>(function BaseSeparator(
  { orientation = 'horizontal', semantic = false, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role={semantic ? 'separator' : undefined}
      aria-hidden={semantic ? undefined : true}
      aria-orientation={semantic && orientation === 'vertical' ? 'vertical' : undefined}
      className={cn(
        orientation === 'vertical'
          ? 'w-px shrink-0 self-stretch bg-border'
          : 'h-px w-full shrink-0 bg-border',
        className,
      )}
      {...rest}
    />
  );
});
