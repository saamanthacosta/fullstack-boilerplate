<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    as?: 'div' | 'section' | 'main' | 'article' | 'header' | 'footer' | 'nav';
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  }>(),
  { as: 'div', size: 'lg' },
);

const SIZES = {
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-6xl',
  xl: 'max-w-7xl',
  full: 'max-w-none',
} as const;

const classes = computed(() => ['mx-auto w-full px-4 sm:px-6 lg:px-8', SIZES[props.size]]);
</script>

<template>
  <component :is="as" :class="classes">
    <slot />
  </component>
</template>
