import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type BaseContainerElement =
  'div' | 'section' | 'main' | 'article' | 'header' | 'footer' | 'nav';

export type BaseContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export type BaseContainerProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'className'> & {
  as?: BaseContainerElement;
  /** Content max width. Defaults to `lg` (72rem). */
  size?: BaseContainerSize;
  className?: string;
  children?: ReactNode;
};

const SIZE_CLASSES: Record<BaseContainerSize, string> = {
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-6xl',
  xl: 'max-w-7xl',
  full: 'max-w-none',
};

/**
 * Responsive page/section container: centered, fluid width, gutters that grow
 * at `sm` and `lg`. Pair with `ShowcaseSection`-style vertical rhythm rather
 * than putting page-level spacing inside the container.
 */
export const BaseContainer = forwardRef<HTMLElement, BaseContainerProps>(function BaseContainer(
  { as = 'div', size = 'lg', className, children, ...rest },
  ref,
) {
  const Tag = as as ElementType;
  return (
    <Tag
      ref={ref}
      className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', SIZE_CLASSES[size], className)}
      {...rest}
    >
      {children}
    </Tag>
  );
});
