<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import { DEFAULT_PALETTE_ID, type PaletteId } from '@/lib/palettes';
import { listenForSystemTheme, provideTheme, type Theme } from './theme';

const props = withDefaults(
  defineProps<{
    defaultTheme?: Theme;
    defaultPalette?: PaletteId;
  }>(),
  { defaultTheme: 'system', defaultPalette: DEFAULT_PALETTE_ID },
);

const store = provideTheme(props.defaultTheme, props.defaultPalette);
let stopListening: (() => void) | undefined;

onMounted(() => {
  stopListening = listenForSystemTheme(store);
});

onBeforeUnmount(() => {
  stopListening?.();
});
</script>

<template>
  <slot />
</template>
