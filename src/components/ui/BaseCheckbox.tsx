import * as Checkbox from '@radix-ui/react-checkbox';
import { forwardRef, useId, type ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/cn';
import { BaseIcon } from './BaseIcon';

type CheckboxRootProps = Omit<
  ComponentPropsWithoutRef<typeof Checkbox.Root>,
  | 'aria-describedby'
  | 'aria-invalid'
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'className'
  | 'id'
>;

export type BaseCheckboxProps = CheckboxRootProps & {
  'aria-describedby'?: string;
  /** Visible label; required. Use hideLabel to keep it screen-reader-only. */
  label: string;
  hideLabel?: boolean;
  description?: string;
  error?: string;
  id?: string;
  containerClassName?: string;
  className?: string;
};

/**
 * Accessible checkbox backed by Radix Checkbox.
 *
 * Supports checked, unchecked, and indeterminate state (pass
 * `checked="indeterminate"`), controlled or uncontrolled usage, optional
 * description/error wiring, and a 44px coarse-pointer hit area. The check mark
 * is rendered through BaseIcon and is not the only cue — the label and
 * aria-checked state carry meaning.
 */
export const BaseCheckbox = forwardRef<HTMLButtonElement, BaseCheckboxProps>(function BaseCheckbox(
  {
    label,
    hideLabel = false,
    description,
    error,
    id,
    containerClassName,
    className,
    'aria-describedby': ariaDescribedBy,
    checked,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const checkboxId = id ?? `${generatedId}-checkbox`;
  const descriptionId = description ? `${checkboxId}-description` : undefined;
  const errorId = error ? `${checkboxId}-error` : undefined;
  const describedBy =
    [ariaDescribedBy, descriptionId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('w-full', containerClassName)}>
      <div className="flex items-start gap-3">
        <Checkbox.Root
          ref={ref}
          id={checkboxId}
          checked={checked}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className={cn(
            'relative mt-0.5 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded border border-input bg-background',
            'transition-colors duration-150 motion-reduce:transition-none',
            'data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground',
            'data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground',
            'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            'disabled:cursor-not-allowed disabled:opacity-50',
            "after:absolute after:-inset-3 after:content-['']",
            error && 'border-destructive',
            className,
          )}
          {...rest}
        >
          <Checkbox.Indicator className="flex items-center justify-center">
            <BaseIcon
              name={checked === 'indeterminate' ? 'Minus' : 'Check'}
              size="xs"
              strokeWidth={3}
            />
          </Checkbox.Indicator>
        </Checkbox.Root>

        <div className="min-w-0">
          <label
            htmlFor={checkboxId}
            className={cn(
              hideLabel
                ? 'sr-only'
                : 'block cursor-pointer text-sm font-medium leading-5 text-foreground',
            )}
          >
            {label}
          </label>
          {description ? (
            <p id={descriptionId} className="mt-0.5 text-sm leading-normal text-muted-foreground">
              {description}
            </p>
          ) : null}
          {error ? (
            <p id={errorId} className="mt-1 text-xs font-medium leading-normal text-destructive">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
});
