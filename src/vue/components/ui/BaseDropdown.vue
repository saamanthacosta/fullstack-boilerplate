<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { cn } from '@/lib/cn';
import BaseButton from './BaseButton.vue';
import BaseIcon from './BaseIcon.vue';
import type { VueIconName } from './icons';

interface DropdownItem {
  kind?: 'item';
  id: string;
  label: string;
  icon?: VueIconName;
  disabled?: boolean;
  destructive?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}
interface DropdownGroup {
  kind: 'group';
  id: string;
  label: string;
  items: readonly DropdownItem[];
}
interface DropdownSeparator {
  kind: 'separator';
  id: string;
}
type DropdownEntry = DropdownItem | DropdownGroup | DropdownSeparator;

const props = withDefaults(
  defineProps<{
    entries: readonly DropdownEntry[];
    triggerLabel: string;
    triggerContent?: string;
    triggerIcon?: VueIconName;
    triggerVariant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    open?: boolean;
    defaultOpen?: boolean;
    modal?: boolean;
    align?: 'start' | 'center' | 'end';
    sideOffset?: number;
    triggerClassName?: string;
  }>(),
  {
    triggerVariant: 'ghost',
    defaultOpen: false,
    modal: true,
    align: 'start',
    sideOffset: 4,
  },
);

const emit = defineEmits<{ 'update:open': [open: boolean]; openChange: [open: boolean] }>();

const baseId = useId();
const rootRef = ref<HTMLDivElement | null>(null);
const triggerRef = ref<{ $el?: HTMLElement } | null>(null);
const instance = getCurrentInstance();
const hasOpenProp = computed(() =>
  Boolean(instance?.vnode.props && 'open' in instance.vnode.props),
);
const internalOpen = ref(props.defaultOpen);
const isOpen = computed(() => (hasOpenProp.value ? Boolean(props.open) : internalOpen.value));

function setOpen(next: boolean) {
  if (!hasOpenProp.value) internalOpen.value = next;
  emit('update:open', next);
  emit('openChange', next);
}

const ALIGN = { start: 'left-0', center: 'left-1/2 -translate-x-1/2', end: 'right-0' } as const;

const ITEM_CLASSES = [
  'flex min-h-6 w-full cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none',
  'transition-colors motion-reduce:transition-none pointer-coarse:min-h-11 pointer-coarse:min-w-11',
  'focus-visible:bg-accent focus-visible:font-medium focus-visible:text-accent-foreground',
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2',
].join(' ');

function triggerElement(): HTMLElement | null {
  const el = triggerRef.value?.$el;
  return el instanceof HTMLElement ? el : null;
}

function onDocumentPointerDown(event: PointerEvent) {
  if (!isOpen.value) return;
  const target = event.target as Node | null;
  if (target && rootRef.value?.contains(target)) return;
  setOpen(false);
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault();
    setOpen(false);
    nextTick(() => triggerElement()?.focus());
  }
  if (event.key === 'Tab') {
    setOpen(false);
  }
}

watch(
  isOpen,
  (open) => {
    if (open) document.addEventListener('pointerdown', onDocumentPointerDown);
    else document.removeEventListener('pointerdown', onDocumentPointerDown);
  },
  { immediate: true },
);

onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocumentPointerDown));

function selectItem(item: DropdownItem) {
  if (item.disabled) return;
  item.onSelect?.();
  setOpen(false);
  nextTick(() => triggerElement()?.focus());
}
</script>

<template>
  <div ref="rootRef" class="relative inline-flex">
    <BaseButton
      ref="triggerRef"
      :variant="triggerVariant"
      :aria-label="triggerLabel"
      :leading-icon="triggerIcon"
      aria-haspopup="menu"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :class="triggerClassName"
      @click="setOpen(!isOpen)"
    >
      <slot name="trigger">{{ triggerContent ?? triggerLabel }}</slot>
    </BaseButton>
    <div
      v-if="isOpen"
      role="menu"
      :aria-label="triggerLabel"
      :class="
        cn(
          'absolute top-full z-50 mt-1 min-w-48 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-lg border border-border bg-surface p-1 text-foreground shadow-lg outline-none',
          ALIGN[align],
        )
      "
      @keydown="onKeydown"
    >
      <template v-for="entry in entries" :key="entry.id">
        <div
          v-if="entry.kind === 'separator'"
          role="separator"
          aria-hidden="true"
          class="my-1 h-px bg-border"
        />
        <div
          v-else-if="entry.kind === 'group'"
          role="group"
          :aria-labelledby="`${baseId}-group-${entry.id}`"
        >
          <div
            :id="`${baseId}-group-${entry.id}`"
            class="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            {{ entry.label }}
          </div>
          <button
            v-for="item in entry.items"
            :key="item.id"
            type="button"
            :role="item.selected !== undefined ? 'menuitemcheckbox' : 'menuitem'"
            :aria-checked="item.selected !== undefined ? item.selected : undefined"
            :aria-disabled="item.disabled ? 'true' : undefined"
            :disabled="item.disabled"
            :class="
              cn(
                ITEM_CLASSES,
                item.selected === true
                  ? 'bg-accent font-semibold text-accent-foreground'
                  : 'hover:bg-surface-muted',
                item.disabled && 'cursor-not-allowed text-muted-foreground',
                item.destructive && !item.disabled && 'text-destructive',
              )
            "
            @click="selectItem(item)"
          >
            <BaseIcon v-if="item.icon" :name="item.icon" size="sm" class="shrink-0" />
            <span class="min-w-0 flex-1 whitespace-normal break-words">{{ item.label }}</span>
            <BaseIcon
              v-if="item.selected === true"
              name="Check"
              size="sm"
              class="ml-auto shrink-0"
            />
          </button>
        </div>
        <button
          v-else
          type="button"
          :role="entry.selected !== undefined ? 'menuitemcheckbox' : 'menuitem'"
          :aria-checked="entry.selected !== undefined ? entry.selected : undefined"
          :aria-disabled="entry.disabled ? 'true' : undefined"
          :disabled="entry.disabled"
          :class="
            cn(
              ITEM_CLASSES,
              entry.selected === true
                ? 'bg-accent font-semibold text-accent-foreground'
                : 'hover:bg-surface-muted',
              entry.disabled && 'cursor-not-allowed text-muted-foreground',
              entry.destructive && !entry.disabled && 'text-destructive',
            )
          "
          @click="selectItem(entry)"
        >
          <BaseIcon v-if="entry.icon" :name="entry.icon" size="sm" class="shrink-0" />
          <span class="min-w-0 flex-1 whitespace-normal break-words">{{ entry.label }}</span>
          <BaseIcon
            v-if="entry.selected === true"
            name="Check"
            size="sm"
            class="ml-auto shrink-0"
          />
        </button>
      </template>
    </div>
  </div>
</template>
