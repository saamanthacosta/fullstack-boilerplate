/* eslint-disable jsx-a11y/role-supports-aria-props -- form wrappers intentionally mirror the disabled submit state. */
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type FormHTMLAttributes,
  type ReactNode,
  type SubmitEvent,
} from 'react';
import { BaseButton, type BaseButtonVariant } from './BaseButton';
import { BaseTypography } from './BaseTypography';

export interface BaseFormFieldError {
  /** Must match the `id` applied to the corresponding BaseInput/BaseSelect/BaseTextarea. */
  fieldId: string;
  /** Caller-localized error message rendered in the summary and linked to the field. */
  message: string;
}

export type BaseFormProps = Omit<
  FormHTMLAttributes<HTMLFormElement>,
  'aria-busy' | 'aria-disabled' | 'children' | 'className'
> & {
  children?: ReactNode;
  className?: string;
  /**
   * Controlled validation errors. When non-empty, an error summary renders at
   * the top; after a failed submit attempt focus moves to the summary. Each
   * entry links to `#<fieldId>`, which must match the control's `id`.
   */
  errors?: BaseFormFieldError[];
  /** Required heading for the error summary. */
  errorSummaryTitle: string;
  /** Required submit button label. */
  submitLabel: string;
  loading?: boolean;
  disabled?: boolean;
  submitVariant?: BaseButtonVariant;
  submitClassName?: string;
  /** Additional actions rendered beside the submit button. */
  actions?: ReactNode;
};

/**
 * Form wrapper composing BaseButton for submit and an accessible error summary.
 *
 * Blocks duplicate click/Enter submissions while `loading`, sets `aria-busy`,
 * and focuses the error summary after a submit attempt with errors. Defaults to
 * `noValidate` so validation copy stays consistent and caller-localized instead
 * of relying on browser-native messages.
 */
export const BaseForm = forwardRef<HTMLFormElement, BaseFormProps>(function BaseForm(
  {
    children,
    className,
    errors = [],
    errorSummaryTitle,
    submitLabel,
    loading = false,
    disabled = false,
    submitVariant = 'primary',
    submitClassName,
    actions,
    noValidate = true,
    onSubmit,
    ...rest
  },
  ref,
) {
  const summaryHeadingId = useId();
  const summaryRef = useRef<HTMLDivElement>(null);
  const [submissionCount, setSubmissionCount] = useState(0);
  const hasErrors = errors.length > 0;

  useEffect(() => {
    if (submissionCount > 0 && hasErrors) {
      summaryRef.current?.focus();
    }
  }, [submissionCount, hasErrors]);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    if (loading || disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onSubmit?.(event);
    setSubmissionCount((count) => count + 1);
  };

  return (
    <form
      ref={ref}
      noValidate={noValidate}
      aria-busy={loading ? true : undefined}
      aria-disabled={disabled ? true : undefined}
      onSubmit={handleSubmit}
      className={className}
      {...rest}
    >
      {hasErrors ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          aria-labelledby={summaryHeadingId}
          className="mb-4 rounded-lg border border-destructive-border bg-destructive-surface p-4 text-sm focus:outline-solid focus:outline-2 focus:outline-offset-2 focus:outline-ring"
        >
          <BaseTypography
            variant="heading"
            level={2}
            id={summaryHeadingId}
            className="mb-2 whitespace-normal break-words text-base"
          >
            {errorSummaryTitle}
          </BaseTypography>
          <ul className="list-disc space-y-1 pl-5">
            {errors.map((error) => (
              <li key={error.fieldId} className="whitespace-normal break-words">
                <a
                  href={`#${error.fieldId}`}
                  className="inline-flex min-h-6 max-w-full items-center rounded-sm px-1 py-0.5 text-left text-primary underline underline-offset-2 hover:text-primary-hover hover:decoration-2 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {error.message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {children}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <BaseButton
          type="submit"
          variant={submitVariant}
          loading={loading}
          disabled={disabled}
          className={submitClassName}
        >
          {submitLabel}
        </BaseButton>
        {actions}
      </div>
    </form>
  );
});
