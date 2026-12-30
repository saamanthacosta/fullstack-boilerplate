import { useId } from 'react';
import { cn } from '@/lib/cn';

/** Accessible-name contract shared by form fields: a label, or aria-label/labelledby. */
export type FieldLabelProps =
  | {
      label: string;
      /** Visually hide the label while keeping it as the accessible name. */
      hideLabel?: boolean;
      'aria-label'?: string;
      'aria-labelledby'?: string;
    }
  | {
      label?: undefined;
      hideLabel?: never;
      'aria-label': string;
      'aria-labelledby'?: string;
    }
  | {
      label?: undefined;
      hideLabel?: never;
      'aria-labelledby': string;
      'aria-label'?: string;
    };

export interface FieldIds {
  controlId: string;
  labelId: string;
  hintId: string;
  errorId: string;
}

export function useFieldIds(providedId: string | undefined, suffix: string): FieldIds {
  const generated = useId();
  return {
    controlId: providedId ?? `${generated}-${suffix}`,
    labelId: `${generated}-label`,
    hintId: `${generated}-hint`,
    errorId: `${generated}-error`,
  };
}

export function buildDescribedBy(
  ariaDescribedBy: string | undefined,
  hint: string | undefined,
  error: string | undefined,
  ids: Pick<FieldIds, 'hintId' | 'errorId'>,
): string | undefined {
  const value = [ariaDescribedBy, hint ? ids.hintId : undefined, error ? ids.errorId : undefined]
    .filter(Boolean)
    .join(' ');
  return value || undefined;
}

export function FieldLabel({
  id,
  htmlFor,
  label,
  hideLabel = false,
  className,
}: {
  id?: string;
  htmlFor: string;
  label?: string;
  hideLabel?: boolean;
  className?: string;
}) {
  if (label === undefined) return null;
  return (
    <label
      id={id}
      htmlFor={htmlFor}
      className={cn(
        hideLabel ? 'sr-only' : 'mb-1.5 block text-sm font-medium text-foreground',
        className,
      )}
    >
      {label}
    </label>
  );
}

export function FieldMessages({
  hintId,
  errorId,
  hint,
  error,
  className,
}: {
  hintId: string;
  errorId: string;
  hint?: string;
  error?: string;
  className?: string;
}) {
  if (!hint && !error) return null;
  return (
    <div className={cn('mt-1.5 space-y-1', className)}>
      {hint ? (
        <p id={hintId} className="text-xs leading-normal text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs font-medium leading-normal text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Shared border/background state tokens for text-like controls. */
export function fieldStateClasses({
  disabled,
  readOnly,
  error,
}: {
  disabled?: boolean;
  readOnly?: boolean;
  error?: boolean;
}): string {
  if (disabled) return 'cursor-not-allowed border-border bg-surface-muted text-muted-foreground';
  if (readOnly) return 'cursor-default border-border bg-surface-muted text-foreground';
  if (error) return 'border-destructive bg-background text-foreground';
  return 'border-input bg-background text-foreground';
}
