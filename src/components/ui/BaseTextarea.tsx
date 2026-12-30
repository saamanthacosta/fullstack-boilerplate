import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import {
  FieldLabel,
  FieldMessages,
  buildDescribedBy,
  fieldStateClasses,
  useFieldIds,
  type FieldLabelProps,
} from './field';

type BaseTextareaCommonProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'aria-describedby' | 'aria-invalid' | 'aria-label' | 'aria-labelledby' | 'className' | 'id'
> & {
  containerClassName?: string;
  /** Classes for the textarea element itself. */
  className?: string;
  labelClassName?: string;
  id?: string;
  hint?: string;
  error?: string;
  'aria-describedby'?: string;
};

export type BaseTextareaProps = BaseTextareaCommonProps & FieldLabelProps;

/**
 * Accessible multiline text primitive. Mirrors BaseInput's label, hint, and
 * error wiring; the placeholder is never the sole accessible name.
 */
export const BaseTextarea = forwardRef<HTMLTextAreaElement, BaseTextareaProps>(
  function BaseTextarea(props, ref) {
    const {
      label,
      hideLabel = false,
      hint,
      error,
      containerClassName,
      className,
      labelClassName,
      id,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      disabled = false,
      readOnly = false,
      rows = 4,
      ...rest
    } = props;

    const ids = useFieldIds(id, 'textarea');
    const describedBy = buildDescribedBy(ariaDescribedBy, hint, error, ids);

    return (
      <div className={cn('w-full', containerClassName)}>
        <FieldLabel
          htmlFor={ids.controlId}
          label={label}
          hideLabel={hideLabel}
          className={labelClassName}
        />

        <textarea
          ref={ref}
          id={ids.controlId}
          rows={rows}
          disabled={disabled || undefined}
          readOnly={readOnly || undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className={cn(
            'w-full min-h-24 resize-y rounded-lg border px-3 py-2 text-sm whitespace-pre-wrap break-words shadow-xs',
            'transition-colors motion-reduce:transition-none',
            'placeholder:text-muted-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            'disabled:focus-visible:outline-none',
            fieldStateClasses({ disabled, readOnly, error: Boolean(error) }),
            className,
          )}
          {...rest}
        />

        <FieldMessages hintId={ids.hintId} errorId={ids.errorId} hint={hint} error={error} />
      </div>
    );
  },
);
