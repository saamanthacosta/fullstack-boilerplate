import { forwardRef, type ElementType, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BaseSkeletonVariant = 'text' | 'title' | 'circle' | 'rect';
export type BaseSkeletonSize = 'sm' | 'md' | 'lg';
export type BaseSkeletonMode = 'inline' | 'block';

type BaseSkeletonNativeProps = Omit<
  HTMLAttributes<HTMLElement>,
  'aria-hidden' | 'children' | 'className' | 'role'
>;

export type BaseSkeletonProps = BaseSkeletonNativeProps & {
  variant?: BaseSkeletonVariant;
  size?: BaseSkeletonSize;
  mode?: BaseSkeletonMode;
  className?: string;
};

const TEXT_SIZE_CLASSES: Record<BaseSkeletonSize, string> = {
  sm: 'h-3',
  md: 'h-4',
  lg: 'h-5',
};

const TITLE_SIZE_CLASSES: Record<BaseSkeletonSize, string> = {
  sm: 'h-5',
  md: 'h-7',
  lg: 'h-9',
};

const CIRCLE_SIZE_CLASSES: Record<BaseSkeletonSize, string> = {
  sm: 'size-8',
  md: 'size-10',
  lg: 'size-12',
};

const RECT_SIZE_CLASSES: Record<BaseSkeletonSize, string> = {
  sm: 'h-20',
  md: 'h-32',
  lg: 'h-44',
};

function variantClasses(
  variant: BaseSkeletonVariant,
  size: BaseSkeletonSize,
  mode: BaseSkeletonMode,
): string {
  const display = mode === 'inline' ? 'inline-block align-middle' : 'block';
  switch (variant) {
    case 'title':
      return cn(display, TITLE_SIZE_CLASSES[size], mode === 'inline' ? 'w-40' : 'w-2/3', 'rounded');
    case 'circle':
      return cn(display, CIRCLE_SIZE_CLASSES[size], 'shrink-0 rounded-full');
    case 'rect':
      return cn(
        display,
        RECT_SIZE_CLASSES[size],
        mode === 'inline' ? 'w-40' : 'w-full',
        'rounded-md',
      );
    case 'text':
    default:
      return cn(display, TEXT_SIZE_CLASSES[size], mode === 'inline' ? 'w-24' : 'w-full', 'rounded');
  }
}

/**
 * Layout-stable skeleton placeholder.
 *
 * Skeletons are always `aria-hidden="true"` and carry no copy. Announce loading
 * separately with a `role="status"` `BaseLoader`, `aria-busy` on the region,
 * or both. Sizing utilities supplied through `className` override the variant
 * defaults so layout stays stable.
 */
export const BaseSkeleton = forwardRef<HTMLElement, BaseSkeletonProps>(function BaseSkeleton(
  { variant = 'text', size = 'md', mode = 'block', className, ...rest },
  ref,
) {
  const Tag = (mode === 'inline' ? 'span' : 'div') as ElementType;
  return (
    <Tag
      ref={ref}
      aria-hidden="true"
      className={cn(
        variantClasses(variant, size, mode),
        'animate-pulse bg-surface-muted motion-reduce:animate-none',
        className,
      )}
      {...rest}
    />
  );
});
