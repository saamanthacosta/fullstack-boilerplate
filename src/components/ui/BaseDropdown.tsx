import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { forwardRef, useId, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { BaseButton, type BaseButtonVariant } from './BaseButton';
import { BaseIcon } from './BaseIcon';
import type { IconName } from './icons';

export interface BaseDropdownItem {
  kind?: 'item';
  id: string;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  /** Destructive meaning relies on the label and optional icon, never color alone. */
  destructive?: boolean;
  /**
   * When defined, the item renders checkbox semantics (`menuitemcheckbox` /
   * aria-checked) with a trailing check icon and selected styling.
   */
  selected?: boolean;
  onSelect?: () => void;
}

export interface BaseDropdownGroup {
  kind: 'group';
  id: string;
  /** Group label associated with the group via aria-labelledby. */
  label: string;
  items: readonly BaseDropdownItem[];
}

export interface BaseDropdownSeparatorEntry {
  kind: 'separator';
  id: string;
}

export type BaseDropdownEntry = BaseDropdownItem | BaseDropdownGroup | BaseDropdownSeparatorEntry;

export type BaseDropdownProps = {
  entries: readonly BaseDropdownEntry[];
  /** Accessible name for the trigger. */
  triggerLabel: string;
  /** Optional visible trigger content; defaults to triggerLabel. */
  triggerContent?: ReactNode;
  triggerIcon?: IconName;
  triggerVariant?: Extract<BaseButtonVariant, 'primary' | 'secondary' | 'outline' | 'ghost'>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Modal menus hide sibling content from assistive tech while open. */
  modal?: boolean;
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  className?: string;
  triggerClassName?: string;
};

const CONTENT_CLASSES = [
  'z-50 min-w-48 max-w-[calc(100vw-1rem)] max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto',
  'rounded-lg border border-border bg-surface p-1 text-foreground shadow-lg outline-none',
].join(' ');

const ITEM_CLASSES = [
  'flex min-h-6 w-full cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none',
  'transition-colors motion-reduce:transition-none pointer-coarse:min-h-11 pointer-coarse:min-w-11',
  'focus-visible:bg-accent focus-visible:font-medium focus-visible:text-accent-foreground',
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2',
].join(' ');

const TABBABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'object',
  'embed',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function isTabbable(element: HTMLElement): boolean {
  if (element.hasAttribute('disabled') || element.hidden) return false;
  if (element.getAttribute('aria-hidden') === 'true' || element.closest('[hidden], [inert]'))
    return false;
  return !element.closest('[role="menu"]');
}

function getAdjacentTabStop(trigger: HTMLElement | null, backwards: boolean): HTMLElement | null {
  if (!trigger) return null;
  const stops = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)).filter(
    isTabbable,
  );
  const index = stops.indexOf(trigger);
  if (index === -1) return null;
  return stops[index + (backwards ? -1 : 1)] ?? null;
}

/**
 * Accessible dropdown menu backed by Radix DropdownMenu.
 *
 * The trigger is a BaseButton, so Radix supplies aria-haspopup/aria-expanded,
 * typeahead, arrow-key navigation, Escape focus return, outside-click close,
 * and viewport collision handling. Items may be plain actions, selectable
 * entries (with `selected`), disabled, or destructive; groups and separators
 * build settings-style menus. Tab moves focus to the next tab stop on the page
 * instead of leaving focus on body. All icons render through BaseIcon.
 */
export const BaseDropdown = forwardRef<HTMLButtonElement, BaseDropdownProps>(function BaseDropdown(
  {
    entries,
    triggerLabel,
    triggerContent,
    triggerIcon,
    triggerVariant = 'ghost',
    open,
    defaultOpen,
    onOpenChange,
    modal = true,
    align = 'start',
    sideOffset = 4,
    className,
    triggerClassName,
  },
  ref,
) {
  const baseId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const pendingTabFocusRef = useRef<HTMLElement | null>(null);
  const isControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
  const resolvedOpen = isControlled ? open : uncontrolledOpen;

  const setOpen = (nextOpen: boolean) => {
    if (!isControlled) setUncontrolledOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const setTriggerRef = (node: HTMLButtonElement | null) => {
    triggerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const renderItem = (item: BaseDropdownItem) => {
    const isSelectable = item.selected !== undefined;
    return (
      <DropdownMenu.Item
        key={item.id}
        {...(isSelectable
          ? ({ role: 'menuitemcheckbox', 'aria-checked': item.selected } as const)
          : {})}
        textValue={item.label}
        aria-disabled={item.disabled ? true : undefined}
        onSelect={(event) => {
          if (item.disabled) {
            event.preventDefault();
            return;
          }
          item.onSelect?.();
        }}
        className={cn(
          ITEM_CLASSES,
          item.selected === true
            ? 'bg-accent font-semibold text-accent-foreground hover:bg-accent'
            : 'hover:bg-surface-muted',
          item.disabled && 'cursor-not-allowed text-muted-foreground',
          item.destructive && !item.disabled && 'text-destructive',
        )}
      >
        {item.icon ? <BaseIcon name={item.icon} size="sm" className="shrink-0" /> : null}
        <span className="min-w-0 flex-1 whitespace-normal break-words">{item.label}</span>
        {item.selected === true ? (
          <BaseIcon name="Check" size="sm" className="ml-auto shrink-0" />
        ) : null}
      </DropdownMenu.Item>
    );
  };

  return (
    <DropdownMenu.Root open={resolvedOpen} onOpenChange={setOpen} modal={modal}>
      <div className="inline-flex">
        <DropdownMenu.Trigger asChild>
          <BaseButton
            ref={setTriggerRef}
            variant={triggerVariant}
            aria-label={triggerLabel}
            leadingIcon={triggerIcon}
            className={triggerClassName}
          >
            {triggerContent ?? triggerLabel}
          </BaseButton>
        </DropdownMenu.Trigger>
      </div>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={align}
          sideOffset={sideOffset}
          collisionPadding={8}
          onKeyDownCapture={(event) => {
            if (event.key !== 'Tab') return;
            event.preventDefault();
            event.stopPropagation();
            pendingTabFocusRef.current = getAdjacentTabStop(triggerRef.current, event.shiftKey);
            setOpen(false);
          }}
          onCloseAutoFocus={(event) => {
            const pendingTarget = pendingTabFocusRef.current;
            pendingTabFocusRef.current = null;
            if (pendingTarget) {
              event.preventDefault();
              if (pendingTarget.isConnected) pendingTarget.focus();
              else triggerRef.current?.focus();
              return;
            }
            if (!modal) {
              const active = document.activeElement;
              if (!active || active === document.body || active === document.documentElement) {
                event.preventDefault();
                triggerRef.current?.focus();
              }
            }
          }}
          className={cn(CONTENT_CLASSES, className)}
        >
          {entries.map((entry, index) => {
            if (entry.kind === 'separator') {
              return (
                <DropdownMenu.Separator
                  key={entry.id}
                  aria-hidden="true"
                  className="my-1 h-px bg-border"
                />
              );
            }
            if (entry.kind === 'group') {
              const labelId = `${baseId}-group-${index}`;
              return (
                <DropdownMenu.Group key={entry.id} aria-labelledby={labelId}>
                  <DropdownMenu.Label
                    id={labelId}
                    className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    {entry.label}
                  </DropdownMenu.Label>
                  {entry.items.map(renderItem)}
                </DropdownMenu.Group>
              );
            }
            return renderItem(entry);
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
});
