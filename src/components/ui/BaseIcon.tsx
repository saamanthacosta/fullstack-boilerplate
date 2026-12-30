import { forwardRef, type SVGProps } from 'react';
import { cn } from '@/lib/cn';
import { ICONS, type IconName } from './icons';

export type BaseIconSize = 'xs' | 'sm' | 'md' | 'lg';

const ICON_SIZE_CONFIG: Record<BaseIconSize, { className: string; pixels: number }> = {
  xs: { className: 'size-3.5', pixels: 14 },
  sm: { className: 'size-4', pixels: 16 },
  md: { className: 'size-5', pixels: 20 },
  lg: { className: 'size-6', pixels: 24 },
};

type BaseIconCommonProps = Omit<
  SVGProps<SVGSVGElement>,
  'aria-hidden' | 'aria-label' | 'children' | 'focusable' | 'ref' | 'role' | 'strokeWidth'
> & {
  name: IconName;
  /** Token-based size scale: `xs` 14px, `sm` 16px (default), `md` 20px, `lg` 24px. */
  size?: BaseIconSize;
  /** Stroke width, default 2. Use 1.5 next to regular text and 2 beside semibold text. */
  strokeWidth?: number;
};

type BaseIconDecorativeProps = BaseIconCommonProps & {
  /** Decorative mode (default when no label is given). */
  decorative?: true;
  label?: undefined;
};

type BaseIconLabeledProps = BaseIconCommonProps & {
  /** Labeled mode exposes `role="img"` with a caller-localized accessible name. */
  decorative?: false;
  label: string;
};

export type BaseIconProps = BaseIconDecorativeProps | BaseIconLabeledProps;

/**
 * Accessible icon wrapper around the central registry.
 *
 * Icons are decorative (`aria-hidden="true"`) by default. Pass `label` when
 * the icon carries meaning on its own (never alongside visible text that
 * already communicates the same thing).
 */
export const BaseIcon = forwardRef<SVGSVGElement, BaseIconProps>(function BaseIcon(
  { name, size = 'sm', strokeWidth = 2, className, label, decorative, ...rest },
  ref,
) {
  const Icon = ICONS[name];
  const sizeConfig = ICON_SIZE_CONFIG[size];
  const isDecorative = label === undefined && (decorative === undefined || decorative === true);

  return (
    <Icon
      ref={ref}
      size={sizeConfig.pixels}
      strokeWidth={strokeWidth}
      className={cn(sizeConfig.className, 'shrink-0', className)}
      focusable="false"
      aria-hidden={isDecorative ? true : undefined}
      role={isDecorative ? undefined : 'img'}
      aria-label={isDecorative ? undefined : label}
      {...rest}
    />
  );
});
