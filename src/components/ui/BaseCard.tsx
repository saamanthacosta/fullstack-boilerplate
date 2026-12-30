import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

const CARD_SURFACE_CLASSES = 'rounded-xl border border-border bg-surface text-foreground shadow-xs';
const HEADER_DEFAULT_CLASSES = 'px-5 pt-5';
const BODY_DEFAULT_CLASSES = 'p-5';
const FOOTER_DEFAULT_CLASSES = 'border-t border-border px-5 py-4';

type NonInteractiveCardProps = Omit<
  HTMLAttributes<HTMLElement>,
  | 'className'
  | 'children'
  | 'onClick'
  | 'onDoubleClick'
  | 'onKeyDown'
  | 'onKeyUp'
  | 'onPointerDown'
  | 'role'
  | 'tabIndex'
>;

export type BaseCardHeaderElement = 'div' | 'header';
export type BaseCardFooterElement = 'div' | 'footer';
export type BaseCardRootElement = 'div' | 'article' | 'section';

export type BaseCardHeaderProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  as?: BaseCardHeaderElement;
  className?: string;
  children?: ReactNode;
};

export type BaseCardBodyProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  className?: string;
  children?: ReactNode;
};

export type BaseCardFooterProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  as?: BaseCardFooterElement;
  className?: string;
  children?: ReactNode;
};

export type BaseCardProps = NonInteractiveCardProps & {
  /** Root element; `article`/`section` enables semantic header/footer slots. */
  as?: BaseCardRootElement;
  className?: string;
  header?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
};

/**
 * Static surface card with optional header/body/footer slots.
 *
 * Cards are never clickable `div`s: no onClick/role/tabIndex props are
 * accepted. Interactive cards compose a real `BaseLink` or `BaseButton` as the
 * single primary control, and never nest interactive elements inside an
 * interactive root. Extra vertical spacing inside the body is the caller's job
 * (for example a `space-y-4` wrapper).
 */
export const BaseCardHeader = forwardRef<HTMLElement, BaseCardHeaderProps>(function BaseCardHeader(
  { as = 'div', className, children, ...rest },
  ref,
) {
  const Tag = as as ElementType;
  return (
    <Tag ref={ref} className={cn(HEADER_DEFAULT_CLASSES, className)} {...rest}>
      {children}
    </Tag>
  );
});

export const BaseCardBody = forwardRef<HTMLDivElement, BaseCardBodyProps>(function BaseCardBody(
  { className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cn(BODY_DEFAULT_CLASSES, className)} {...rest}>
      {children}
    </div>
  );
});

export const BaseCardFooter = forwardRef<HTMLElement, BaseCardFooterProps>(function BaseCardFooter(
  { as = 'div', className, children, ...rest },
  ref,
) {
  const Tag = as as ElementType;
  return (
    <Tag ref={ref} className={cn(FOOTER_DEFAULT_CLASSES, className)} {...rest}>
      {children}
    </Tag>
  );
});

export const BaseCard = forwardRef<HTMLElement, BaseCardProps>(function BaseCard(
  { as = 'div', className, header, footer, children, ...rest },
  ref,
) {
  const Tag = as as ElementType;
  const semanticSlots = as === 'article' || as === 'section';
  return (
    <Tag ref={ref} className={cn(CARD_SURFACE_CLASSES, className)} {...rest}>
      {header !== undefined ? (
        <BaseCardHeader as={semanticSlots ? 'header' : 'div'}>{header}</BaseCardHeader>
      ) : null}
      {children !== undefined ? <BaseCardBody>{children}</BaseCardBody> : null}
      {footer !== undefined ? (
        <BaseCardFooter as={semanticSlots ? 'footer' : 'div'}>{footer}</BaseCardFooter>
      ) : null}
    </Tag>
  );
});
