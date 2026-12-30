import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import {
  FieldLabel,
  FieldMessages,
  buildDescribedBy,
  fieldStateClasses,
  useFieldIds,
  type FieldLabelProps,
} from './field';
import { BaseIcon } from './BaseIcon';
import type { IconName } from './icons';

type BaseInputCommonProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'aria-describedby' | 'aria-invalid' | 'aria-label' | 'aria-labelledby' | 'className' | 'id'
> & {
  /** Extra classes for the outer field container. */
  containerClassName?: string;
  /** Classes for the input element itself. */
  className?: string;
  /** Classes for the visible/hidden label element. */
  labelClassName?: string;
  id?: string;
  hint?: string;
  error?: string;
  /** Decorative leading icon rendered through BaseIcon. */
  leadingIcon?: IconName;
  /**
   * Trailing interactive action slot. Pass a real BaseButton with its own
   * accessible name — never a bare icon. It overlays the right padding.
   */
  trailingAction?: ReactNode;
  'aria-describedby'?: string;
};

export type BaseInputProps = BaseInputCommonProps & FieldLabelProps;

/**
 * Accessible text input primitive.
 *
 * The accessible name comes from a visible label, a visually hidden label, or
 * aria-label/aria-labelledby; a placeholder is never the sole name. Hint and
 * error text are wired through `useId` via aria-describedby, and aria-invalid
 * appears only when an error exists. Error text is always visible text; color
 * is never the only error cue.
 */
export const BaseInput = forwardRef<HTMLInputElement, BaseInputProps>(
  function BaseInput(props, ref) {
    const {
      label,
      hideLabel = false,
      hint,
      error,
      leadingIcon,
      trailingAction,
      containerClassName,
      className,
      labelClassName,
      id,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      disabled = false,
      readOnly = false,
      ...rest
    } = props;

    const ids = useFieldIds(id, 'input');
    const describedBy = buildDescribedBy(ariaDescribedBy, hint, error, ids);

    const inputClasses = cn(
      'w-full min-h-11 rounded-lg border py-2 text-sm shadow-xs transition-colors motion-reduce:transition-none',
      'placeholder:text-muted-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
      'disabled:focus-visible:outline-none',
      leadingIcon ? 'pl-10' : 'pl-3',
      trailingAction ? 'pr-12' : 'pr-3',
      fieldStateClasses({ disabled, readOnly, error: Boolean(error) }),
      className,
    );

    return (
      <div className={cn('w-full', containerClassName)}>
        <FieldLabel
          htmlFor={ids.controlId}
          label={label}
          hideLabel={hideLabel}
          className={labelClassName}
        />

        <div className="relative">
          {leadingIcon ? (
            <BaseIcon
              name={leadingIcon}
              size="sm"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
          ) : null}

          <input
            ref={ref}
            id={ids.controlId}
            disabled={disabled || undefined}
            readOnly={readOnly || undefined}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            className={inputClasses}
            {...rest}
          />

          {trailingAction ? (
            <span className="absolute inset-y-0 right-1 flex items-center">{trailingAction}</span>
          ) : null}
        </div>

        <FieldMessages hintId={ids.hintId} errorId={ids.errorId} hint={hint} error={error} />
      </div>
    );
  },
);
