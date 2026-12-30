<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    src: string;
    alt: string;
    ratio?: 'auto' | 'square' | 'video' | '4/3' | '3/4' | '21/9';
    fit?: 'cover' | 'contain';
    rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
    loading?: 'lazy' | 'eager';
    decoding?: 'async' | 'sync' | 'auto';
    wrapperClassName?: string;
  }>(),
  { ratio: 'auto', fit: 'cover', rounded: 'none', loading: 'lazy', decoding: 'async' },
);

const RATIOS = {
  auto: '',
  square: 'aspect-square',
  video: 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '3/4': 'aspect-[3/4]',
  '21/9': 'aspect-[21/9]',
} as const;
const ROUNDED = {
  none: '',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
} as const;

const imageClasses = computed(() => [
  'shadow-[0_0_0_1px_var(--image-outline)]',
  props.ratio === 'auto'
    ? 'block h-auto w-full'
    : ['block size-full', props.fit === 'cover' ? 'object-cover' : 'object-contain'],
  props.ratio === 'auto' ? ROUNDED[props.rounded] : undefined,
]);
const wrapperClasses = computed(() => [
  'overflow-hidden',
  RATIOS[props.ratio],
  ROUNDED[props.rounded],
  props.wrapperClassName,
]);
</script>

<template>
  <img
    v-if="ratio === 'auto'"
    :src="src"
    :alt="alt"
    :loading="loading"
    :decoding="decoding"
    :class="imageClasses"
  />
  <div v-else :class="wrapperClasses">
    <img :src="src" :alt="alt" :loading="loading" :decoding="decoding" :class="imageClasses" />
  </div>
</template>
