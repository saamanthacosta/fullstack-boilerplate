import {
  forwardRef,
  type ButtonHTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';
import { BaseIcon } from './BaseIcon';
import { BaseLoader, type BaseLoaderSize } from './BaseLoader';
import type { IconName } from './icons';

export type BaseButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
export type BaseButtonTextSize = 'sm' | 'md' | 'lg';
export type BaseButtonIconSize = 'compact' | 'touch';

const VARIANT_CLASSES: Record<BaseButtonVariant, string> = {
  primary: 'border-transparent bg-primary text-primary-foreground hover:bg-primary-hover',
  secondary:
    'border-transparent bg-secondary text-secondary-foreground hover:bg-border active:bg-border/80',
  outline:
    'border-input bg-background text-foreground hover:bg-surface-muted active:bg-surface-muted',
  ghost:
    'border-transparent bg-transparent text-foreground hover:bg-surface-muted active:bg-surface-muted',
  destructive:
    'border-transparent bg-destructive text-destructive-foreground hover:bg-destructive-hover',
};

const TEXT_SIZE_CLASSES: Record<BaseButtonTextSize, string> = {
  sm: 'min-h-9 px-3 py-2 text-sm pointer-coarse:min-h-11 pointer-coarse:min-w-11',
  md: 'min-h-10 px-4 py-2 text-sm pointer-coarse:min-h-11 pointer-coarse:min-w-11',
  lg: 'min-h-11 px-5 py-2.5 text-base pointer-coarse:min-h-11 pointer-coarse:min-w-11',
};

const ICON_SIZE_CLASSES: Record<BaseButtonIconSize, string> = {
  compact: 'size-9 pointer-coarse:size-11',
  touch: 'size-11',
};

const BASE_CLASSES = [
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border font-medium',
  'transition-[background-color,border-color,color,opacity,transform] duration-150 motion-reduce:transition-none',
  'press-pop active:scale-[0.96] disabled:pointer-events-none',
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  'disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-muted-foreground',
  'aria-disabled:cursor-not-allowed aria-disabled:active:scale-100',
].join(' ');

function isIconSize(
  size: BaseButtonTextSize | BaseButtonIconSize | undefined,
): size is BaseButtonIconSize {
  return size === 'compact' || size === 'touch';
}

type BaseButtonCommonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-label' | 'aria-labelledby' | 'children' | 'className' | 'type'
> & {
  variant?: BaseButtonVariant;
  /** Defaults to `button` so buttons never submit forms accidentally. */
  type?: 'button' | 'submit' | 'reset';
  /**
   * Loading uses `aria-disabled`/`aria-busy`, keeps focus, preserves the
   * accessible name, and suppresses activation.
   */
  loading?: boolean;
  className?: string;
};

export type BaseTextButtonProps = BaseButtonCommonProps & {
  children: ReactNode;
  /** Text-only when omitted; text + leading icon when provided. */
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  icon?: never;
  size?: BaseButtonTextSize;
  'aria-label'?: string;
  'aria-labelledby'?: string;
};

type BaseIconOnlyAccessibleNameProps =
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-labelledby': string; 'aria-label'?: string };

export type BaseIconOnlyButtonProps = BaseButtonCommonProps &
  BaseIconOnlyAccessibleNameProps & {
    children?: never;
    /** Icon-only buttons require an icon and a compile-time accessible name. */
    icon: IconName;
    leadingIcon?: never;
    trailingIcon?: never;
    size?: BaseButtonIconSize;
  };

export type BaseButtonProps = BaseTextButtonProps | BaseIconOnlyButtonProps;

function getTextIconSize(size: BaseButtonTextSize): 'sm' | 'md' {
  return size === 'lg' ? 'md' : 'sm';
}

function getTextLoaderSize(size: BaseButtonTextSize): BaseLoaderSize {
  return size === 'lg' ? 'large' : 'medium';
}

/**
 * Base action button.
 *
 * Variants: primary, secondary, outline, ghost, destructive. Sizes: sm/md/lg
 * for text buttons and compact/touch for icon-only buttons (44px hit area on
 * coarse pointers). Icon-only buttons require an accessible name at compile
 * time. Loading keeps focus on the button, hides the leading icon behind a
 * same-size spinner, and suppresses click/submit activation. Use BaseLink for
 * navigation, never a button with an onClick that changes location.
 */
export const BaseButton = forwardRef<HTMLButtonElement, BaseButtonProps>(
  function BaseButton(props, ref) {
    const {
      variant = 'primary',
      type = 'button',
      loading = false,
      disabled = false,
      className,
      onClick,
      size,
      children,
      icon,
      leadingIcon,
      trailingIcon,
      'aria-disabled': ariaDisabled,
      'aria-busy': ariaBusy,
      ...rest
    } = props;

    const isIconOnly = icon !== undefined;

    let sizeClass: string;
    let iconSize: 'sm' | 'md';
    let loaderSize: BaseLoaderSize;

    if (isIconOnly) {
      const resolved = isIconSize(size) ? size : 'compact';
      sizeClass = ICON_SIZE_CLASSES[resolved];
      iconSize = resolved === 'touch' ? 'md' : 'sm';
      loaderSize = resolved === 'touch' ? 'large' : 'medium';
    } else {
      const resolved = size === 'sm' || size === 'md' || size === 'lg' ? size : 'md';
      sizeClass = TEXT_SIZE_CLASSES[resolved];
      iconSize = getTextIconSize(resolved);
      loaderSize = getTextLoaderSize(resolved);
    }

    const handleClick: MouseEventHandler<HTMLButtonElement> = (event) => {
      if (loading || disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onClick?.(event);
    };

    const loader = loading ? (
      <BaseLoader decorative size={loaderSize} className="shrink-0" />
    ) : null;

    const leading =
      loader ??
      (leadingIcon && !isIconOnly ? <BaseIcon name={leadingIcon} size={iconSize} /> : null);
    const trailing =
      trailingIcon && !isIconOnly ? <BaseIcon name={trailingIcon} size={iconSize} /> : null;

    let content: ReactNode;
    if (isIconOnly) {
      content = loading ? loader : <BaseIcon name={icon} size={iconSize} />;
    } else {
      content = (
        <>
          {leading}
          {children}
          {trailing}
        </>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={loading ? undefined : disabled || undefined}
        aria-disabled={loading ? true : ariaDisabled}
        aria-busy={loading ? true : ariaBusy}
        onClick={handleClick}
        className={cn(
          BASE_CLASSES,
          VARIANT_CLASSES[variant],
          sizeClass,
          loading && 'cursor-progress',
          className,
        )}
        {...rest}
      >
        {content}
      </button>
    );
  },
);
