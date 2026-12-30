<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    as?: 'div' | 'article' | 'section';
  }>(),
  { as: 'div' },
);

const semanticSlots = computed(() => props.as === 'article' || props.as === 'section');
</script>

<template>
  <component :is="as" class="rounded-xl border border-border bg-surface text-foreground shadow-xs">
    <component :is="semanticSlots ? 'header' : 'div'" v-if="$slots.header" class="px-5 pt-5">
      <slot name="header" />
    </component>
    <div v-if="$slots.default" class="p-5"><slot /></div>
    <component
      :is="semanticSlots ? 'footer' : 'div'"
      v-if="$slots.footer"
      class="border-t border-border px-5 py-4"
    >
      <slot name="footer" />
    </component>
  </component>
</template>
