<script setup lang="ts">
import { computed } from 'vue';
import { cn } from '@/lib/cn';
import BaseBadge from '../ui/BaseBadge.vue';
import BaseIcon from '../ui/BaseIcon.vue';
import BaseRadioGroup from '../ui/BaseRadioGroup.vue';
import BaseTypography from '../ui/BaseTypography.vue';
import {
  PALETTE_FAMILIES,
  getPaletteFamily,
  getPaletteVariant,
  palettesForFamily,
} from '@/lib/palettes';
import { useTheme, type Theme } from '../../providers/theme';

const theme = useTheme();

const MODE_OPTIONS: ReadonlyArray<{ value: Theme; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const modeLabel = computed(() =>
  theme.theme.value === 'system' ? 'System' : theme.theme.value === 'dark' ? 'Dark' : 'Light',
);
const currentFamily = computed(() => getPaletteFamily(theme.paletteDefinition.value.family));
const currentVariant = computed(() => getPaletteVariant(theme.paletteDefinition.value.variant));

function setTheme(value: string | undefined) {
  if (value) theme.setTheme(value as Theme);
}
</script>

<template>
  <div class="space-y-7">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <BaseRadioGroup
        label="Color mode"
        :options="MODE_OPTIONS"
        :model-value="theme.theme.value"
        orientation="horizontal"
        hint="Mode and color palette are independent — every palette works in light and dark."
        container-class-name="max-w-xl"
        @update:model-value="setTheme"
      />
      <BaseBadge tone="primary" class="self-start whitespace-nowrap">
        {{ theme.paletteDefinition.value.name }} · {{ currentVariant.label }} · {{ modeLabel }}
      </BaseBadge>
    </div>

    <div>
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div class="max-w-2xl">
          <BaseTypography variant="heading" :level="3" class="text-lg">Color themes</BaseTypography>
          <BaseTypography variant="caption" class="mt-1">
            8 color families × 3 types — Soft, Classic, and Bold — available in both light and dark
            mode.
          </BaseTypography>
        </div>
        <BaseBadge tone="neutral" class="whitespace-nowrap">
          {{ currentFamily.label }} / {{ theme.paletteDefinition.value.name }}
        </BaseBadge>
      </div>

      <div class="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <section
          v-for="family in PALETTE_FAMILIES"
          :key="family.id"
          :aria-labelledby="`vue-palette-family-${family.id}`"
          class="min-w-0 rounded-xl border border-border bg-background p-4"
        >
          <h3
            :id="`vue-palette-family-${family.id}`"
            class="text-sm font-semibold leading-tight text-foreground"
          >
            {{ family.label }}
          </h3>
          <div class="mt-3 space-y-2">
            <button
              v-for="option in palettesForFamily(family.id)"
              :key="option.id"
              type="button"
              :data-palette="option.id"
              :aria-pressed="theme.palette.value === option.id ? 'true' : 'false'"
              :title="option.description"
              :class="
                cn(
                  'flex w-full items-center gap-2.5 rounded-lg border-2 bg-surface px-2.5 py-2 text-left',
                  'transition-[border-color,background-color,transform] duration-150 motion-reduce:transition-none active:scale-[0.98]',
                  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  theme.palette.value === option.id
                    ? 'border-primary shadow-sm'
                    : 'border-border hover:border-primary hover:bg-accent',
                )
              "
              @click="theme.setPalette(option.id)"
            >
              <span aria-hidden="true" class="flex shrink-0 items-center gap-1">
                <span
                  class="size-4 rounded-full bg-primary shadow-[0_0_0_1px_var(--image-outline)]"
                />
                <span class="size-4 rounded-full border border-border bg-secondary" />
                <span class="size-4 rounded-full border border-border bg-accent" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-medium leading-tight text-foreground">
                  {{ option.name }}
                </span>
                <span class="mt-0.5 block text-xs leading-tight text-muted-foreground">
                  {{ getPaletteVariant(option.variant).label }}
                </span>
              </span>
              <BaseIcon
                v-if="theme.palette.value === option.id"
                name="Check"
                size="sm"
                :stroke-width="3"
                class="shrink-0 text-primary"
              />
            </button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
