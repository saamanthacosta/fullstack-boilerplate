<script setup lang="ts">
import { computed } from 'vue';
import BaseDropdown from '../ui/BaseDropdown.vue';
import {
  PALETTE_FAMILIES,
  getPaletteFamily,
  getPaletteVariant,
  palettesForFamily,
  type PaletteId,
} from '@/lib/palettes';
import { useTheme, type Theme } from '../../providers/theme';

const theme = useTheme();

const MODE_OPTIONS: ReadonlyArray<{ value: Theme; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const modeEntries = computed(() => [
  {
    kind: 'group' as const,
    id: 'color-mode',
    label: 'Mode',
    items: MODE_OPTIONS.map((option) => ({
      id: `mode-${option.value}`,
      label: option.label,
      selected: theme.theme.value === option.value,
      onSelect: () => theme.setTheme(option.value),
    })),
  },
]);

const paletteEntries = computed(() =>
  PALETTE_FAMILIES.map((family) => ({
    kind: 'group' as const,
    id: `palette-family-${family.id}`,
    label: family.label,
    items: palettesForFamily(family.id).map((palette) => ({
      id: palette.id,
      label: `${palette.name} — ${getPaletteVariant(palette.variant).label}`,
      selected: palette.id === theme.palette.value,
      onSelect: () => theme.setPalette(palette.id as PaletteId),
    })),
  })),
);

const paletteLabel = computed(() => {
  const definition = theme.paletteDefinition.value;
  const family = getPaletteFamily(definition.family);
  const variant = getPaletteVariant(definition.variant);
  return `Color palette: ${definition.name} (${family.label}, ${variant.label})`;
});
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <BaseDropdown
      :entries="paletteEntries"
      :trigger-label="paletteLabel"
      :trigger-content="theme.paletteDefinition.value.name"
      trigger-icon="Palette"
      trigger-variant="outline"
      align="end"
    />
    <BaseDropdown
      :entries="modeEntries"
      :trigger-label="`Color mode: ${theme.theme.value}`"
      :trigger-content="theme.theme.value"
      trigger-icon="Monitor"
      trigger-variant="outline"
      align="end"
    />
  </div>
</template>
