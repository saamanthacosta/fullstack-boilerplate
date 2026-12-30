import * as Select from '@radix-ui/react-select';
import { forwardRef } from 'react';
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

export interface BaseSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface BaseSelectGroup {
  label: string;
  options: readonly BaseSelectOption[];
}

type BaseSelectCommonProps = {
  options?: readonly BaseSelectOption[];
  groups?: readonly BaseSelectGroup[];
  /** Required placeholder shown before a value is selected; never the sole accessible name. */
  placeholder: string;
  hint?: string;
  error?: string;
  id?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  containerClassName?: string;
  labelClassName?: string;
  triggerClassName?: string;
  contentClassName?: string;
  'aria-describedby'?: string;
};

export type BaseSelectProps = BaseSelectCommonProps & FieldLabelProps;

const TRIGGER_CLASSES = [
  'flex w-full min-h-11 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm shadow-xs',
  'transition-colors motion-reduce:transition-none',
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  'disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-muted-foreground',
  'disabled:focus-visible:outline-none',
].join(' ');

const ITEM_CLASSES = [
  'relative flex min-h-6 w-full cursor-pointer select-none items-center gap-2 rounded-md py-1.5 pl-2 pr-8 text-left text-sm text-foreground outline-none',
  'transition-colors motion-reduce:transition-none pointer-coarse:min-h-11',
  'hover:bg-surface-muted',
  'focus-visible:bg-accent focus-visible:font-medium focus-visible:text-accent-foreground',
  'data-[state=checked]:font-semibold',
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2',
  'data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground',
].join(' ');

/**
 * Accessible select backed by Radix Select.
 *
 * Mirrors BaseInput's label/hint/error wiring (aria-describedby, aria-invalid
 * only with an error, explicit id applied to the trigger for error-summary
 * links) and supports grouped options, controlled/uncontrolled values, and
 * native name submission. The selected option is marked with a check icon, not
 * color alone. The popover width is capped to the viewport so it never causes
 * horizontal overflow on mobile.
 */
export const BaseSelect = forwardRef<HTMLButtonElement, BaseSelectProps>(function BaseSelect(
  {
    options,
    groups,
    placeholder,
    hint,
    error,
    label,
    hideLabel = false,
    id,
    value,
    defaultValue,
    onValueChange,
    name,
    disabled = false,
    required = false,
    containerClassName,
    labelClassName,
    triggerClassName,
    contentClassName,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
  },
  ref,
) {
  const ids = useFieldIds(id, 'trigger');
  const describedBy = buildDescribedBy(ariaDescribedBy, hint, error, ids);
  const resolvedLabelledBy =
    ariaLabelledBy ?? (label !== undefined && !ariaLabel ? ids.labelId : undefined);

  const renderOption = (option: BaseSelectOption) => (
    <Select.Item
      key={option.value}
      value={option.value}
      disabled={option.disabled}
      textValue={option.label}
      className={ITEM_CLASSES}
    >
      <Select.ItemText className="min-w-0 flex-1 whitespace-normal break-words">
        {option.label}
      </Select.ItemText>
      <Select.ItemIndicator className="pointer-events-none absolute right-2 inline-flex items-center justify-center">
        <BaseIcon name="Check" size="sm" />
      </Select.ItemIndicator>
    </Select.Item>
  );

  return (
    <div className={cn('w-full', containerClassName)}>
      <FieldLabel
        id={ids.labelId}
        htmlFor={ids.controlId}
        label={label}
        hideLabel={hideLabel}
        className={labelClassName}
      />

      <Select.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        name={name}
        disabled={disabled}
        required={required}
      >
        <Select.Trigger
          ref={ref}
          id={ids.controlId}
          aria-label={ariaLabel}
          aria-labelledby={resolvedLabelledBy}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className={cn(
            TRIGGER_CLASSES,
            fieldStateClasses({ disabled, error: Boolean(error) }),
            triggerClassName,
          )}
        >
          <Select.Value
            placeholder={<span className="text-muted-foreground">{placeholder}</span>}
            className="min-w-0 flex-1 whitespace-normal break-words"
          />
          <Select.Icon className="inline-flex shrink-0 items-center justify-center text-muted-foreground">
            <BaseIcon name="ChevronDown" size="sm" />
          </Select.Icon>
        </Select.Trigger>

        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={4}
            collisionPadding={8}
            className={cn(
              'z-50 max-h-[min(16rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-1rem)] rounded-lg border border-border bg-surface text-foreground shadow-lg outline-none',
              contentClassName,
            )}
          >
            <Select.Viewport className="p-1">
              {options?.map(renderOption)}
              {groups?.map((group, index) => (
                <Select.Group key={`${group.label}-${index}`}>
                  <Select.Label className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {group.label}
                  </Select.Label>
                  {group.options.map(renderOption)}
                </Select.Group>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>

      <FieldMessages hintId={ids.hintId} errorId={ids.errorId} hint={hint} error={error} />
    </div>
  );
});
