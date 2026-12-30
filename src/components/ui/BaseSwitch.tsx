import * as Switch from '@radix-ui/react-switch';
import { forwardRef, useId, type ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/cn';

type SwitchRootProps = Omit<
  ComponentPropsWithoutRef<typeof Switch.Root>,
  'aria-describedby' | 'aria-label' | 'aria-labelledby' | 'children' | 'className' | 'id'
>;

type BaseSwitchLabelProps =
  | {
      label: string;
      /** Visually hide the label while keeping it as the accessible name. */
      hideLabel?: boolean;
      'aria-label'?: string;
    }
  | {
      label?: undefined;
      hideLabel?: never;
      'aria-label': string;
    };

export type BaseSwitchProps = SwitchRootProps &
  BaseSwitchLabelProps & {
    'aria-describedby'?: string;
    /** Optional supporting text rendered under the label and wired via aria-describedby. */
    description?: string;
    id?: string;
    containerClassName?: string;
    className?: string;
  };

/**
 * Accessible on/off switch backed by Radix Switch (`role="switch"`).
 *
 * Renders a settings-row layout: label + optional description on the left,
 * control on the right. The label is clickable and the switch has a 44px hit
 * area on coarse pointers via a pseudo-element. State is conveyed by position,
 * track color, and `aria-checked` — never by color alone.
 */
export const BaseSwitch = forwardRef<HTMLButtonElement, BaseSwitchProps>(function BaseSwitch(
  {
    label,
    hideLabel = false,
    description,
    id,
    containerClassName,
    className,
    'aria-label': ariaLabel,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const switchId = id ?? `${generatedId}-switch`;
  const descriptionId = description ? `${switchId}-description` : undefined;
  const describedBy = [ariaDescribedBy, descriptionId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex items-start justify-between gap-4', containerClassName)}>
      {label !== undefined ? (
        <div className="min-w-0">
          <label
            htmlFor={switchId}
            className={cn(
              hideLabel ? 'sr-only' : 'block cursor-pointer text-sm font-medium text-foreground',
            )}
          >
            {label}
          </label>
          {description ? (
            <p id={descriptionId} className="mt-0.5 text-sm leading-normal text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      ) : null}

      <Switch.Root
        ref={ref}
        id={switchId}
        aria-label={label === undefined ? ariaLabel : undefined}
        aria-describedby={describedBy}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-input',
          'transition-colors duration-150 motion-reduce:transition-none',
          'data-[state=checked]:bg-primary',
          'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          'disabled:cursor-not-allowed disabled:opacity-50',
          "after:absolute after:-inset-2.5 after:content-['']",
          className,
        )}
        {...rest}
      >
        <Switch.Thumb
          className={cn(
            'pointer-events-none block size-5 rounded-full bg-surface shadow-sm',
            'transition-transform duration-150 motion-reduce:transition-none',
            'data-[state=checked]:translate-x-5',
          )}
        />
      </Switch.Root>
    </div>
  );
});
