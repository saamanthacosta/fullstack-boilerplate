<script setup lang="ts">
import { computed } from 'vue';
import BaseIcon from './BaseIcon.vue';
import type { VueIconName } from './icons';

const props = withDefaults(
  defineProps<{
    tone?: 'info' | 'success' | 'warning' | 'danger';
    title?: string;
    role?: 'status' | 'alert' | 'note';
  }>(),
  { tone: 'info' },
);

const TONES: Record<
  'info' | 'success' | 'warning' | 'danger',
  { icon: VueIconName; classes: string; role: 'status' | 'alert' }
> = {
  info: {
    icon: 'Info',
    classes: 'border-info-border bg-info-surface text-info',
    role: 'status',
  },
  success: {
    icon: 'CircleCheck',
    classes: 'border-success-border bg-success-surface text-success',
    role: 'status',
  },
  warning: {
    icon: 'TriangleAlert',
    classes: 'border-warning-border bg-warning-surface text-warning',
    role: 'alert',
  },
  danger: {
    icon: 'CircleAlert',
    classes: 'border-destructive-border bg-destructive-surface text-destructive',
    role: 'alert',
  },
};

const config = computed(() => TONES[props.tone]);
const classes = computed(() => [
  'flex items-start gap-3 rounded-lg border p-4',
  config.value.classes,
]);
</script>

<template>
  <div :role="role ?? config.role" :class="classes">
    <BaseIcon :name="config.icon" size="md" class="mt-0.5" />
    <div class="min-w-0 flex-1">
      <p v-if="title" class="text-sm font-semibold text-current">{{ title }}</p>
      <div :class="['text-sm leading-relaxed text-foreground', title && 'mt-0.5']">
        <slot />
      </div>
    </div>
    <div v-if="$slots.action" class="shrink-0"><slot name="action" /></div>
  </div>
</template>
