<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { cn } from '@/lib/cn';
import BaseIcon from './BaseIcon.vue';

interface AccordionItem {
  id: string;
  trigger: string;
  content: string;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    type?: 'single' | 'multiple';
    collapsible?: boolean;
    items: readonly AccordionItem[];
    headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
    defaultValue?: string | readonly string[];
    value?: string | readonly string[];
  }>(),
  { type: 'single', collapsible: false, headingLevel: 3 },
);

const emit = defineEmits<{
  'update:value': [value: string | string[]];
  valueChange: [value: string | string[]];
}>();

const baseId = useId();
const internal = ref<string | readonly string[] | undefined>(
  props.defaultValue ?? (props.type === 'multiple' ? [] : undefined),
);
const current = computed<string | readonly string[] | undefined>(
  () => props.value ?? internal.value,
);

function isOpen(id: string): boolean {
  const value = current.value;
  return Array.isArray(value) ? value.includes(id) : value === id;
}

function toggle(item: AccordionItem) {
  if (item.disabled) return;
  let next: string | string[];
  if (props.type === 'multiple') {
    const values = Array.isArray(current.value) ? [...current.value] : [];
    next = values.includes(item.id)
      ? values.filter((value) => value !== item.id)
      : [...values, item.id];
  } else if (isOpen(item.id)) {
    if (!props.collapsible) return;
    next = '';
  } else {
    next = item.id;
  }
  if (props.value === undefined) internal.value = next;
  emit('update:value', next);
  emit('valueChange', next);
}

function headingTag(): string {
  return `h${props.headingLevel}`;
}
</script>

<template>
  <div
    :class="
      cn(
        'w-full min-w-0 overflow-hidden rounded-xl border border-border bg-surface text-foreground',
      )
    "
  >
    <div
      v-for="(item, index) in items"
      :key="item.id"
      class="border-b border-border last:border-b-0"
    >
      <component :is="headingTag()" class="m-0">
        <button
          :id="`${baseId}-trigger-${index}`"
          type="button"
          :aria-expanded="isOpen(item.id) ? 'true' : 'false'"
          :aria-controls="`${baseId}-content-${index}`"
          :disabled="item.disabled"
          :class="
            cn(
              'group flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-foreground',
              'transition-colors hover:bg-surface-muted motion-reduce:transition-none',
              'focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
              'disabled:cursor-not-allowed disabled:text-muted-foreground',
            )
          "
          @click="toggle(item)"
        >
          <span class="min-w-0 flex-1 whitespace-normal break-words">{{ item.trigger }}</span>
          <BaseIcon
            name="ChevronDown"
            size="sm"
            :class="
              cn(
                'shrink-0 transition-transform duration-200 motion-reduce:transition-none',
                isOpen(item.id) && 'rotate-180',
              )
            "
          />
        </button>
      </component>
      <div
        v-if="isOpen(item.id)"
        :id="`${baseId}-content-${index}`"
        role="region"
        :aria-labelledby="`${baseId}-trigger-${index}`"
        class="overflow-hidden text-sm text-foreground"
      >
        <div class="whitespace-normal break-words px-4 pb-4 pt-0 leading-relaxed">
          {{ item.content }}
        </div>
      </div>
    </div>
  </div>
</template>
