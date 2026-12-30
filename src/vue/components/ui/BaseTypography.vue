<script setup lang="ts">
import { computed } from 'vue';

type Variant = 'display' | 'title' | 'heading' | 'lead' | 'body' | 'caption' | 'eyebrow' | 'label';

const props = withDefaults(
  defineProps<{
    variant: Variant;
    level?: 1 | 2 | 3 | 4 | 5 | 6;
    as?: string;
    htmlFor?: string;
  }>(),
  { level: 2 },
);

const VARIANTS: Record<Variant, string> = {
  display:
    'font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl',
  title:
    'font-display text-2xl font-medium leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl',
  heading: 'font-display text-xl font-medium leading-snug text-foreground sm:text-2xl',
  lead: 'text-base leading-relaxed text-muted-foreground sm:text-lg',
  body: 'text-base leading-relaxed text-foreground',
  caption: 'text-xs leading-normal text-muted-foreground',
  eyebrow: 'text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground',
  label: 'text-sm font-medium text-foreground',
};

const isHeading = computed(
  () => props.variant === 'display' || props.variant === 'title' || props.variant === 'heading',
);
const tag = computed(() => {
  if (props.variant === 'label') return 'label';
  if (isHeading.value) return `h${props.level}`;
  return props.as ?? 'p';
});
</script>

<template>
  <component :is="tag" :for="variant === 'label' ? htmlFor : undefined" :class="VARIANTS[variant]">
    <slot />
  </component>
</template>
