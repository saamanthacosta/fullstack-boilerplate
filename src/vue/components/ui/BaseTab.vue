<script setup lang="ts">
import { computed, nextTick, ref, useAttrs, useId } from 'vue';
import { cn } from '@/lib/cn';
import BaseIcon from './BaseIcon.vue';
import type { VueIconName } from './icons';

interface TabItem {
  value: string;
  label: string;
  icon?: VueIconName;
  disabled?: boolean;
  content?: string;
}

const props = withDefaults(
  defineProps<{
    tabs: readonly TabItem[];
    orientation?: 'horizontal' | 'vertical';
    activationMode?: 'automatic' | 'manual';
    value?: string;
    defaultValue?: string;
  }>(),
  { orientation: 'horizontal', activationMode: 'automatic' },
);

const emit = defineEmits<{ 'update:value': [value: string]; valueChange: [value: string] }>();
const attrs = useAttrs();
const baseId = useId();
const internal = ref(
  props.defaultValue ?? props.tabs.find((tab) => !tab.disabled)?.value ?? props.tabs[0]?.value,
);
const active = computed(() => props.value ?? internal.value);
const isVertical = computed(() => props.orientation === 'vertical');

function select(value: string) {
  if (props.value === undefined) internal.value = value;
  emit('update:value', value);
  emit('valueChange', value);
}

function triggerClasses(): string {
  return [
    'relative inline-flex min-h-11 min-w-6 max-w-full items-center justify-center gap-2 rounded-md border-b-2 border-transparent px-3 py-2 text-sm font-medium',
    isVertical.value && 'justify-start border-b-0 border-l-2',
    'text-muted-foreground transition-colors motion-reduce:transition-none',
    'pointer-coarse:min-h-11 pointer-coarse:min-w-11 hover:text-foreground',
    'focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
    'disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:text-muted-foreground',
    'data-[state=active]:border-primary data-[state=active]:bg-surface data-[state=active]:font-semibold data-[state=active]:text-foreground',
  ].join(' ');
}

function onKeydown(event: KeyboardEvent, index: number) {
  const keys = isVertical.value
    ? { next: 'ArrowDown', prev: 'ArrowUp' }
    : { next: 'ArrowRight', prev: 'ArrowLeft' };
  let nextIndex = -1;
  if (event.key === keys.next) nextIndex = (index + 1) % props.tabs.length;
  else if (event.key === keys.prev) nextIndex = (index - 1 + props.tabs.length) % props.tabs.length;
  else if (event.key === 'Home') nextIndex = 0;
  else if (event.key === 'End') nextIndex = props.tabs.length - 1;
  if (nextIndex < 0) return;
  event.preventDefault();
  let candidate = nextIndex;
  for (let steps = 0; steps < props.tabs.length; steps += 1) {
    if (!props.tabs[candidate].disabled) break;
    candidate = (candidate + 1) % props.tabs.length;
  }
  const next = props.tabs[candidate];
  if (next.disabled) return;
  if (props.activationMode === 'automatic') select(next.value);
  nextTick(() => document.getElementById(`${baseId}-tab-${next.value}`)?.focus());
}
</script>

<template>
  <div
    :class="
      cn(
        'w-full min-w-0',
        isVertical && 'flex flex-col gap-4 sm:flex-row',
        attrs.class as string | undefined,
      )
    "
  >
    <div
      role="tablist"
      :aria-label="(attrs['aria-label'] as string | undefined) ?? undefined"
      :aria-labelledby="(attrs['aria-labelledby'] as string | undefined) ?? undefined"
      :aria-orientation="orientation"
      :class="
        cn(
          isVertical
            ? 'flex min-w-0 flex-col gap-1 border-r border-border pr-2'
            : 'flex flex-wrap items-center gap-1 border-b border-border',
        )
      "
    >
      <button
        v-for="(tab, index) in tabs"
        :id="`${baseId}-tab-${tab.value}`"
        :key="tab.value"
        type="button"
        role="tab"
        :aria-selected="active === tab.value ? 'true' : 'false'"
        :aria-controls="`${baseId}-panel-${tab.value}`"
        :tabindex="active === tab.value ? 0 : -1"
        :disabled="tab.disabled"
        :data-state="active === tab.value ? 'active' : 'inactive'"
        :class="
          cn(
            triggerClasses(),
            active === tab.value && 'border-primary bg-surface font-semibold text-foreground',
          )
        "
        @click="select(tab.value)"
        @keydown="onKeydown($event, index)"
      >
        <BaseIcon v-if="tab.icon" :name="tab.icon" size="sm" class="shrink-0" />
        <span class="min-w-0 whitespace-normal break-words">{{ tab.label }}</span>
      </button>
    </div>
    <template v-for="tab in tabs" :key="tab.value">
      <div
        v-if="active === tab.value"
        :id="`${baseId}-panel-${tab.value}`"
        role="tabpanel"
        :aria-labelledby="`${baseId}-tab-${tab.value}`"
        tabindex="0"
        :class="
          cn(
            'min-w-0 flex-1 whitespace-normal break-words rounded-lg border border-border bg-surface p-4 text-sm text-foreground',
            'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            !isVertical && 'mt-4',
          )
        "
      >
        <slot name="panel" :tab="tab">{{ tab.content }}</slot>
      </div>
    </template>
  </div>
</template>
