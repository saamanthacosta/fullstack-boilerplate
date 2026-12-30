import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BaseLoaderSize = 'small' | 'medium' | 'large';
export type BaseLoaderMode = 'inline' | 'block';

const SPINNER_SIZE_CLASSES: Record<BaseLoaderSize, string> = {
  small: 'size-3',
  medium: 'size-4',
  large: 'size-5',
};

const LABEL_SIZE_CLASSES: Record<BaseLoaderSize, string> = {
  small: 'text-xs',
  medium: 'text-sm',
  large: 'text-base',
};

type BaseLoaderCommonProps = Omit<
  HTMLAttributes<HTMLSpanElement>,
  'aria-hidden' | 'aria-label' | 'children' | 'role'
> & {
  size?: BaseLoaderSize;
  /** Inline (default) sits in text/control flow; block centers across the container. */
  mode?: BaseLoaderMode;
  /** Show the status label visibly; defaults to screen-reader-only. */
  labelVisible?: boolean;
  className?: string;
};

type BaseLoaderStatusProps = BaseLoaderCommonProps & {
  decorative?: false;
  /** Required caller-provided status text (localize it in the host app). */
  label: string;
};

type BaseLoaderDecorativeProps = BaseLoaderCommonProps & {
  /** Decorative mode for embedded loaders such as BaseButton. */
  decorative: true;
  label?: undefined;
  labelVisible?: undefined;
};

export type BaseLoaderProps = BaseLoaderStatusProps | BaseLoaderDecorativeProps;

/**
 * Accessible loading indicator.
 *
 * Status mode requires a non-empty `label`, renders it inside `role="status"`
 * (visually hidden unless `labelVisible`), and degrades to a static ring under
 * `prefers-reduced-motion`. Decorative mode is hidden from assistive tech and
 * is used inside buttons that already expose `aria-busy`.
 */
export const BaseLoader = forwardRef<HTMLSpanElement, BaseLoaderProps>(function BaseLoader(
  {
    size = 'medium',
    mode = 'inline',
    decorative = false,
    className,
    labelVisible = false,
    ...props
  },
  ref,
) {
  const { label, ...rest } = props as { label?: string } & HTMLAttributes<HTMLSpanElement>;

  if (!decorative && (typeof label !== 'string' || label.trim().length === 0)) {
    throw new Error('BaseLoader status mode requires a non-empty label.');
  }

  return (
    <span
      ref={ref}
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative ? true : undefined}
      className={cn(
        mode === 'block'
          ? 'flex w-full items-center justify-center gap-2'
          : 'inline-flex items-center gap-2',
        decorative ? 'text-current' : 'text-foreground',
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-block shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none',
          SPINNER_SIZE_CLASSES[size],
        )}
      />
      {!decorative && label ? (
        <span className={cn(LABEL_SIZE_CLASSES[size], labelVisible ? undefined : 'sr-only')}>
          {label}
        </span>
      ) : null}
    </span>
  );
});
