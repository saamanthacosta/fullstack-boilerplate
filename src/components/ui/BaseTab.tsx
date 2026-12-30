import * as Tabs from '@radix-ui/react-tabs';
import { forwardRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { BaseIcon } from './BaseIcon';
import type { IconName } from './icons';

export interface BaseTabItem {
  value: string;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  content: ReactNode;
}

export type BaseTabOrientation = 'horizontal' | 'vertical';
export type BaseTabActivationMode = 'automatic' | 'manual';

type BaseTabAccessibleNameProps =
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-labelledby': string; 'aria-label'?: string };

export type BaseTabProps = BaseTabAccessibleNameProps & {
  tabs: readonly BaseTabItem[];
  orientation?: BaseTabOrientation;
  activationMode?: BaseTabActivationMode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  listClassName?: string;
  triggerClassName?: string;
  panelClassName?: string;
};

function triggerClasses(orientation: BaseTabOrientation): string {
  return cn(
    'relative inline-flex min-h-11 min-w-6 max-w-full items-center justify-center gap-2 rounded-md border-b-2 border-transparent px-3 py-2 text-sm font-medium',
    orientation === 'vertical' && 'justify-start border-b-0 border-l-2',
    'text-muted-foreground transition-colors motion-reduce:transition-none',
    'pointer-coarse:min-h-11 pointer-coarse:min-w-11 hover:text-foreground',
    'focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
    'disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:text-muted-foreground',
    'data-[state=active]:border-primary data-[state=active]:bg-surface data-[state=active]:font-semibold data-[state=active]:text-foreground',
  );
}

/**
 * Accessible tabs backed by Radix Tabs.
 *
 * Supports horizontal/vertical orientation, automatic/manual activation, and
 * controlled/uncontrolled values. The caller supplies the tablist name via
 * aria-label or aria-labelledby. Long labels wrap rather than truncate; the
 * active state is conveyed by aria-selected, weight, and a border indicator,
 * not color alone. On narrow screens, horizontal lists wrap to multiple rows.
 */
export const BaseTab = forwardRef<HTMLDivElement, BaseTabProps>(function BaseTab(
  {
    tabs,
    orientation = 'horizontal',
    activationMode = 'automatic',
    value,
    defaultValue,
    onValueChange,
    className,
    listClassName,
    triggerClassName,
    panelClassName,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
  },
  ref,
) {
  const isVertical = orientation === 'vertical';
  // Keep an active tab in uncontrolled mode even when the caller omits defaultValue.
  const resolvedDefaultValue = defaultValue ?? tabs.find((tab) => !tab.disabled)?.value;
  return (
    <Tabs.Root
      ref={ref}
      orientation={orientation}
      activationMode={activationMode}
      value={value}
      defaultValue={resolvedDefaultValue}
      onValueChange={onValueChange}
      className={cn('w-full min-w-0', isVertical && 'flex flex-col gap-4 sm:flex-row', className)}
    >
      <Tabs.List
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={cn(
          isVertical
            ? 'flex min-w-0 flex-col gap-1 border-r border-border pr-2'
            : 'flex flex-wrap items-center gap-1 border-b border-border',
          listClassName,
        )}
      >
        {tabs.map((tab) => (
          <Tabs.Trigger
            key={tab.value}
            value={tab.value}
            disabled={tab.disabled}
            className={cn(triggerClasses(orientation), triggerClassName)}
          >
            {tab.icon ? <BaseIcon name={tab.icon} size="sm" className="shrink-0" /> : null}
            <span className="min-w-0 whitespace-normal break-words">{tab.label}</span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      {tabs.map((tab) => (
        <Tabs.Content
          key={tab.value}
          value={tab.value}
          tabIndex={0}
          className={cn(
            'min-w-0 flex-1 whitespace-normal break-words rounded-lg border border-border bg-surface p-4 text-sm text-foreground',
            'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            !isVertical && 'mt-4',
            panelClassName,
          )}
        >
          {tab.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
});
