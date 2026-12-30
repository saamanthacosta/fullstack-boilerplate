<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    label?: string;
    decorative?: boolean;
    size?: 'small' | 'medium' | 'large';
    mode?: 'inline' | 'block';
    labelVisible?: boolean;
  }>(),
  { size: 'medium', mode: 'inline', decorative: false, labelVisible: false },
);

if (!props.decorative && (typeof props.label !== 'string' || props.label.trim().length === 0)) {
  throw new Error('BaseLoader status mode requires a non-empty label.');
}

const SPINNER = { small: 'size-3', medium: 'size-4', large: 'size-5' } as const;
const LABEL = { small: 'text-xs', medium: 'text-sm', large: 'text-base' } as const;

const rootClasses = computed(() => [
  props.mode === 'block'
    ? 'flex w-full items-center justify-center gap-2'
    : 'inline-flex items-center gap-2',
  props.decorative ? 'text-current' : 'text-foreground',
]);
const spinnerClasses = computed(() => [
  'inline-block shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none',
  SPINNER[props.size],
]);
const labelClasses = computed(() => [
  LABEL[props.size],
  props.labelVisible ? undefined : 'sr-only',
]);
</script>

<template>
  <span
    :role="decorative ? undefined : 'status'"
    :aria-hidden="decorative ? 'true' : undefined"
    :class="rootClasses"
  >
    <span aria-hidden="true" :class="spinnerClasses" />
    <span v-if="!decorative && label" :class="labelClasses">{{ label }}</span>
  </span>
</template>
