<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    orientation?: 'horizontal' | 'vertical';
    semantic?: boolean;
  }>(),
  { orientation: 'horizontal', semantic: false },
);

const classes = computed(() =>
  props.orientation === 'vertical'
    ? 'w-px shrink-0 self-stretch bg-border'
    : 'h-px w-full shrink-0 bg-border',
);
</script>

<template>
  <div
    :role="semantic ? 'separator' : undefined"
    :aria-hidden="semantic ? undefined : 'true'"
    :aria-orientation="semantic && orientation === 'vertical' ? 'vertical' : undefined"
    :class="classes"
  />
</template>
