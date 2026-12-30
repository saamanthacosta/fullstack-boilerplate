import { computed, useId } from 'vue';

export interface VueFieldIds {
  controlId: string;
  labelId: string;
  hintId: string;
  errorId: string;
}

export function useVueFieldIds(providedId: () => string | undefined, suffix: string): VueFieldIds {
  const generated = useId();
  return {
    controlId: computed(() => providedId() ?? `${generated}-${suffix}`).value,
    labelId: `${generated}-label`,
    hintId: `${generated}-hint`,
    errorId: `${generated}-error`,
  };
}

export function buildDescribedBy(
  external: string | undefined,
  hint: string | undefined,
  error: string | undefined,
  ids: Pick<VueFieldIds, 'hintId' | 'errorId'>,
): string | undefined {
  const value = [external, hint ? ids.hintId : undefined, error ? ids.errorId : undefined]
    .filter(Boolean)
    .join(' ');
  return value || undefined;
}

export function fieldStateClasses(state: {
  disabled?: boolean;
  readOnly?: boolean;
  error?: boolean;
}): string {
  if (state.disabled)
    return 'cursor-not-allowed border-border bg-surface-muted text-muted-foreground';
  if (state.readOnly) return 'cursor-default border-border bg-surface-muted text-foreground';
  if (state.error) return 'border-destructive bg-background text-foreground';
  return 'border-input bg-background text-foreground';
}

export const FIELD_LABEL_CLASSES = 'mb-1.5 block text-sm font-medium text-foreground';
export const FIELD_MESSAGE_CLASSES = 'mt-1.5 space-y-1';
export const HINT_CLASSES = 'text-xs leading-normal text-muted-foreground';
export const ERROR_CLASSES = 'text-xs font-medium leading-normal text-destructive';
