import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { BaseIcon } from './BaseIcon';
import type { IconName } from './icons';

export type BaseLinkVariant = 'inline' | 'standalone' | 'block' | 'nav';

const VARIANT_CLASSES: Record<BaseLinkVariant, string> = {
  inline:
    'inline rounded-sm text-primary underline underline-offset-2 transition-colors hover:text-primary-hover hover:decoration-2',
  standalone:
    'inline-flex min-h-6 min-w-6 items-center gap-1.5 rounded-md px-1 py-0.5 text-sm font-medium text-primary transition-colors hover:text-primary-hover hover:underline pointer-coarse:min-h-11 pointer-coarse:min-w-11',
  block:
    'flex min-h-6 w-full min-w-6 items-center gap-1.5 rounded-md px-1 py-0.5 text-sm font-medium text-primary transition-colors hover:text-primary-hover hover:underline pointer-coarse:min-h-11 pointer-coarse:min-w-11',
  nav: 'inline-flex min-h-9 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground pointer-coarse:min-h-11',
};

const BASE_CLASSES =
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

function omitProps<T extends object, K extends keyof T>(value: T, keys: readonly K[]): Omit<T, K> {
  const result = { ...value } as Record<string, unknown>;
  for (const key of keys) delete result[String(key)];
  return result as Omit<T, K>;
}

type BaseLinkCommonProps = {
  children: ReactNode;
  /**
   * `inline` follows the WCAG 2.5.8 inline-text exception; `standalone` and
   * `block` meet the 24x24 (44x44 on coarse pointers) target minimum.
   */
  variant?: BaseLinkVariant;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  className?: string;
};

type AnchorBaseProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'aria-disabled' | 'children' | 'className' | 'download' | 'href' | 'rel' | 'role' | 'target'
>;

type BaseLinkSameTabProps = AnchorBaseProps &
  BaseLinkCommonProps & {
    href: string;
    newTab?: false;
    newTabLabel?: never;
    showNewTabIcon?: never;
  };

type BaseLinkNewTabProps = AnchorBaseProps &
  BaseLinkCommonProps & {
    href: string;
    newTab: true;
    /** Required accessible indication rendered as visually hidden text. */
    newTabLabel: string;
    /** Decorative external-link icon paired with the hidden label. Defaults to true. */
    showNewTabIcon?: boolean;
  };

export type BaseLinkProps = BaseLinkSameTabProps | BaseLinkNewTabProps;

const OWN_KEYS = [
  'variant',
  'leadingIcon',
  'trailingIcon',
  'className',
  'children',
  'newTab',
  'newTabLabel',
  'showNewTabIcon',
] as const;

/**
 * Accessible link primitive.
 *
 * Renders a real anchor. External new-tab links require `newTabLabel` (localize
 * it in the host app) and automatically receive `target="_blank"` plus
 * `rel="noopener noreferrer"`. Disabled/button-like anchors are intentionally
 * excluded: use BaseButton for actions.
 */
export const BaseLink = forwardRef<HTMLAnchorElement, BaseLinkProps>(function BaseLink(props, ref) {
  const { variant = 'inline', leadingIcon, trailingIcon, className, children } = props;
  const classes = cn(VARIANT_CLASSES[variant], BASE_CLASSES, className);
  const newTab = props.newTab === true;
  const newTabLabel = props.newTabLabel;

  if (newTab && (typeof newTabLabel !== 'string' || newTabLabel.trim().length === 0)) {
    throw new Error('BaseLink newTab mode requires a non-empty newTabLabel.');
  }

  const anchorProps = omitProps(props, OWN_KEYS) as AnchorHTMLAttributes<HTMLAnchorElement>;
  const showIcon = newTab && (props.showNewTabIcon ?? true);

  return (
    <a
      ref={ref}
      {...anchorProps}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
      className={classes}
    >
      {leadingIcon ? <BaseIcon name={leadingIcon} size="sm" /> : null}
      {children}
      {newTab && newTabLabel ? <span className="sr-only">{` ${newTabLabel.trim()}`}</span> : null}
      {showIcon ? <BaseIcon name="ExternalLink" size="sm" /> : null}
      {trailingIcon ? <BaseIcon name={trailingIcon} size="sm" /> : null}
    </a>
  );
});
