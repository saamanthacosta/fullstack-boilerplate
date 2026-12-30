<script setup lang="ts">
import { computed } from 'vue';
import { VUE_ICONS, type VueIconName } from './icons';

const props = withDefaults(
  defineProps<{
    name: VueIconName;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    strokeWidth?: number;
    label?: string;
    decorative?: boolean;
  }>(),
  { size: 'sm', strokeWidth: 2 },
);

const PIXELS = { xs: 14, sm: 16, md: 20, lg: 24 } as const;
const SIZES = { xs: 'size-3.5', sm: 'size-4', md: 'size-5', lg: 'size-6' } as const;

const icon = computed(() => VUE_ICONS[props.name]);
const isDecorative = computed(() => props.label === undefined);
const pixels = computed(() => PIXELS[props.size]);
</script>

<template>
  <component
    :is="icon"
    :size="pixels"
    :stroke-width="strokeWidth"
    :class="[SIZES[size], 'shrink-0']"
    focusable="false"
    :aria-hidden="isDecorative ? 'true' : undefined"
    :role="isDecorative ? undefined : 'img'"
    :aria-label="isDecorative ? undefined : label"
  />
</template>
