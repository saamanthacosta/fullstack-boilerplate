<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import BaseIcon from './BaseIcon.vue';
import BaseLoader from './BaseLoader.vue';
import type { VueIconName } from './icons';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
    type?: 'button' | 'submit' | 'reset';
    size?: 'sm' | 'md' | 'lg' | 'compact' | 'touch';
    loading?: boolean;
    disabled?: boolean;
    icon?: VueIconName;
    leadingIcon?: VueIconName;
    trailingIcon?: VueIconName;
  }>(),
  { variant: 'primary', type: 'button', loading: false, disabled: false },
);

const emit = defineEmits<{ click: [event: MouseEvent] }>();
const attrs = useAttrs();
const ariaDisabled = computed(() =>
  props.loading ? true : (attrs['aria-disabled'] as boolean | 'true' | 'false' | undefined),
);
const ariaBusy = computed(() =>
  props.loading ? true : (attrs['aria-busy'] as boolean | 'true' | 'false' | undefined),
);

const VARIANTS = {
  primary: 'border-transparent bg-primary text-primary-foreground hover:bg-primary-hover',
  secondary: 'border-transparent bg-secondary text-secondary-foreground hover:bg-border',
  outline: 'border-input bg-background text-foreground hover:bg-surface-muted',
  ghost: 'border-transparent bg-transparent text-foreground hover:bg-surface-muted',
  destructive:
    'border-transparent bg-destructive text-destructive-foreground hover:bg-destructive-hover',
} as const;

const TEXT_SIZES = {
  sm: 'min-h-9 px-3 py-2 text-sm pointer-coarse:min-h-11 pointer-coarse:min-w-11',
  md: 'min-h-10 px-4 py-2 text-sm pointer-coarse:min-h-11 pointer-coarse:min-w-11',
  lg: 'min-h-11 px-5 py-2.5 text-base pointer-coarse:min-h-11 pointer-coarse:min-w-11',
} as const;
const ICON_SIZES = {
  compact: 'size-9 pointer-coarse:size-11',
  touch: 'size-11',
} as const;

const isIconOnly = computed(() => props.icon !== undefined);
const resolvedSize = computed(() => {
  if (isIconOnly.value) {
    return props.size === 'touch' ? 'touch' : 'compact';
  }
  return props.size === 'sm' || props.size === 'lg' ? props.size : 'md';
});
const sizeClass = computed(() =>
  isIconOnly.value
    ? ICON_SIZES[resolvedSize.value as 'compact' | 'touch']
    : TEXT_SIZES[resolvedSize.value as 'sm' | 'md' | 'lg'],
);
const iconSize = computed(() =>
  resolvedSize.value === 'lg' || resolvedSize.value === 'touch' ? 'md' : 'sm',
);
const loaderSize = computed(() =>
  resolvedSize.value === 'lg' || resolvedSize.value === 'touch' ? 'large' : 'medium',
);
const classes = computed(() => [
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border font-medium',
  'transition-[background-color,border-color,color,opacity,transform] duration-150 motion-reduce:transition-none',
  'press-pop active:scale-[0.96] disabled:pointer-events-none',
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  'disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-muted-foreground',
  'aria-disabled:cursor-not-allowed aria-disabled:active:scale-100',
  VARIANTS[props.variant],
  sizeClass.value,
  props.loading && 'cursor-progress',
]);

function handleClick(event: MouseEvent) {
  if (props.loading || props.disabled) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('click', event);
}
</script>

<template>
  <button
    v-bind="$attrs"
    :type="type"
    :disabled="loading ? undefined : disabled || undefined"
    :aria-disabled="ariaDisabled"
    :aria-busy="ariaBusy"
    :class="classes"
    @click="handleClick"
  >
    <template v-if="isIconOnly">
      <BaseLoader v-if="loading" decorative :size="loaderSize" />
      <BaseIcon v-else :name="icon!" :size="iconSize" />
    </template>
    <template v-else>
      <BaseLoader v-if="loading" decorative :size="loaderSize" />
      <BaseIcon v-else-if="leadingIcon" :name="leadingIcon" :size="iconSize" />
      <slot />
      <BaseIcon v-if="trailingIcon" :name="trailingIcon" :size="iconSize" />
    </template>
  </button>
</template>
