<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
    size?: 'sm' | 'md';
    dot?: boolean;
  }>(),
  { tone: 'neutral', size: 'sm', dot: false },
);

const TONES = {
  neutral: 'border-border bg-surface-muted text-foreground',
  primary: 'border-transparent bg-accent text-accent-foreground',
  success: 'border-success-border bg-success-surface text-success',
  warning: 'border-warning-border bg-warning-surface text-warning',
  danger: 'border-destructive-border bg-destructive-surface text-destructive',
  info: 'border-info-border bg-info-surface text-info',
} as const;

const SIZES = {
  sm: 'min-h-5 px-2 py-0.5 text-xs',
  md: 'min-h-6 px-2.5 py-1 text-xs',
} as const;

const classes = computed(() => [
  'inline-flex max-w-full items-center gap-1.5 rounded-full border font-medium leading-tight whitespace-normal break-words',
  TONES[props.tone],
  SIZES[props.size],
]);
</script>

<template>
  <span :class="classes">
    <span v-if="dot" aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-current" />
    <slot />
  </span>
</template>
