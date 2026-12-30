<script setup lang="ts">
import { computed } from 'vue';
import BaseIcon from './BaseIcon.vue';
import type { VueIconName } from './icons';

const props = withDefaults(
  defineProps<{
    href: string;
    variant?: 'inline' | 'standalone' | 'block' | 'nav';
    leadingIcon?: VueIconName;
    trailingIcon?: VueIconName;
    newTab?: boolean;
    newTabLabel?: string;
    showNewTabIcon?: boolean;
  }>(),
  { variant: 'inline', newTab: false, showNewTabIcon: true },
);

if (
  props.newTab &&
  (typeof props.newTabLabel !== 'string' || props.newTabLabel.trim().length === 0)
) {
  throw new Error('BaseLink newTab mode requires a non-empty newTabLabel.');
}

const VARIANTS = {
  inline:
    'inline rounded-sm text-primary underline underline-offset-2 transition-colors hover:text-primary-hover hover:decoration-2',
  standalone:
    'inline-flex min-h-6 min-w-6 items-center gap-1.5 rounded-md px-1 py-0.5 text-sm font-medium text-primary transition-colors hover:text-primary-hover hover:underline pointer-coarse:min-h-11 pointer-coarse:min-w-11',
  block:
    'flex min-h-6 w-full min-w-6 items-center gap-1.5 rounded-md px-1 py-0.5 text-sm font-medium text-primary transition-colors hover:text-primary-hover hover:underline pointer-coarse:min-h-11 pointer-coarse:min-w-11',
  nav: 'inline-flex min-h-9 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground pointer-coarse:min-h-11',
} as const;

const classes = computed(() => [
  VARIANTS[props.variant],
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
]);
</script>

<template>
  <a
    :href="href"
    :target="newTab ? '_blank' : undefined"
    :rel="newTab ? 'noopener noreferrer' : undefined"
    :class="classes"
  >
    <BaseIcon v-if="leadingIcon" :name="leadingIcon" size="sm" />
    <slot />
    <span v-if="newTab && newTabLabel" class="sr-only">{{ ` ${newTabLabel.trim()}` }}</span>
    <BaseIcon v-if="newTab && showNewTabIcon" name="ExternalLink" size="sm" />
    <BaseIcon v-if="trailingIcon" :name="trailingIcon" size="sm" />
  </a>
</template>
