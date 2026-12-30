import * as RadioGroup from '@radix-ui/react-radio-group';
import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import { FieldMessages, buildDescribedBy, useFieldIds } from './field';

export interface BaseRadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export type BaseRadioGroupProps = {
  /** Visible group label rendered as the radiogroup's accessible name. */
  label: string;
  hideLabel?: boolean;
  options: readonly BaseRadioOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  orientation?: 'vertical' | 'horizontal';
  hint?: string;
  error?: string;
  id?: string;
  containerClassName?: string;
  className?: string;
};

/**
 * Accessible single-choice group backed by Radix RadioGroup.
 *
 * Renders `role="radiogroup"` labelled by the visible (or sr-only) group
 * label, with arrow-key navigation, roving tabindex, optional descriptions, and
 * hint/error wiring. The selected indicator is both a filled dot and
 * `aria-checked`, never color alone.
 */
export const BaseRadioGroup = forwardRef<HTMLDivElement, BaseRadioGroupProps>(
  function BaseRadioGroup(
    {
      label,
      hideLabel = false,
      options,
      value,
      defaultValue,
      onValueChange,
      name,
      disabled = false,
      required = false,
      orientation = 'vertical',
      hint,
      error,
      id,
      containerClassName,
      className,
    },
    ref,
  ) {
    const ids = useFieldIds(id, 'radio-group');
    const describedBy = buildDescribedBy(undefined, hint, error, ids);

    return (
      <div className={cn('w-full', containerClassName)}>
        <span
          id={ids.labelId}
          className={cn(hideLabel ? 'sr-only' : 'mb-2 block text-sm font-medium text-foreground')}
        >
          {label}
        </span>

        <RadioGroup.Root
          ref={ref}
          id={ids.controlId}
          aria-labelledby={ids.labelId}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          orientation={orientation}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}
          name={name}
          disabled={disabled}
          required={required}
          className={cn(
            orientation === 'horizontal' ? 'flex flex-wrap gap-x-6 gap-y-3' : 'flex flex-col gap-3',
            className,
          )}
        >
          {options.map((option) => {
            const optionId = `${ids.controlId}-${option.value}`;
            const descriptionId = option.description ? `${optionId}-description` : undefined;
            return (
              <div key={option.value} className="flex items-start gap-3">
                <RadioGroup.Item
                  id={optionId}
                  value={option.value}
                  disabled={option.disabled}
                  aria-describedby={descriptionId}
                  className={cn(
                    'relative mt-0.5 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-background',
                    'transition-colors duration-150 motion-reduce:transition-none',
                    'data-[state=checked]:border-primary',
                    'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    "after:absolute after:-inset-3 after:content-['']",
                  )}
                >
                  <RadioGroup.Indicator className="flex items-center justify-center">
                    <span className="size-2.5 rounded-full bg-primary" />
                  </RadioGroup.Indicator>
                </RadioGroup.Item>
                <div className="min-w-0">
                  <label
                    htmlFor={optionId}
                    className={cn(
                      'block text-sm font-medium leading-5 text-foreground',
                      option.disabled
                        ? 'cursor-not-allowed text-muted-foreground'
                        : 'cursor-pointer',
                    )}
                  >
                    {option.label}
                  </label>
                  {option.description ? (
                    <p
                      id={descriptionId}
                      className="mt-0.5 text-sm leading-normal text-muted-foreground"
                    >
                      {option.description}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </RadioGroup.Root>

        <FieldMessages hintId={ids.hintId} errorId={ids.errorId} hint={hint} error={error} />
      </div>
    );
  },
);
