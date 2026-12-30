<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    variant?: 'text' | 'title' | 'circle' | 'rect';
    size?: 'sm' | 'md' | 'lg';
    mode?: 'inline' | 'block';
  }>(),
  { variant: 'text', size: 'md', mode: 'block' },
);

const TEXT = { sm: 'h-3', md: 'h-4', lg: 'h-5' } as const;
const TITLE = { sm: 'h-5', md: 'h-7', lg: 'h-9' } as const;
const CIRCLE = { sm: 'size-8', md: 'size-10', lg: 'size-12' } as const;
const RECT = { sm: 'h-20', md: 'h-32', lg: 'h-44' } as const;

const classes = computed(() => {
  const display = props.mode === 'inline' ? 'inline-block align-middle' : 'block';
  if (props.variant === 'title') {
    return [
      display,
      TITLE[props.size],
      props.mode === 'inline' ? 'w-40' : 'w-2/3',
      'rounded',
      'animate-pulse bg-surface-muted motion-reduce:animate-none',
    ];
  }
  if (props.variant === 'circle') {
    return [
      display,
      CIRCLE[props.size],
      'shrink-0 rounded-full',
      'animate-pulse bg-surface-muted motion-reduce:animate-none',
    ];
  }
  if (props.variant === 'rect') {
    return [
      display,
      RECT[props.size],
      props.mode === 'inline' ? 'w-40' : 'w-full',
      'rounded-md',
      'animate-pulse bg-surface-muted motion-reduce:animate-none',
    ];
  }
  return [
    display,
    TEXT[props.size],
    props.mode === 'inline' ? 'w-24' : 'w-full',
    'rounded',
    'animate-pulse bg-surface-muted motion-reduce:animate-none',
  ];
});
</script>

<template>
  <component :is="mode === 'inline' ? 'span' : 'div'" aria-hidden="true" :class="classes" />
</template>
