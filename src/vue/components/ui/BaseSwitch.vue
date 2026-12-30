<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { cn } from '@/lib/cn';
import { useVueFieldIds } from './field';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label?: string;
    hideLabel?: boolean;
    description?: string;
    id?: string;
    disabled?: boolean;
    containerClassName?: string;
  }>(),
  { hideLabel: false, disabled: false },
);

const model = defineModel<boolean>({ default: false });
const attrs = useAttrs();
const ids = useVueFieldIds(() => props.id, 'switch');
const descriptionId = computed(() =>
  props.description ? `${ids.controlId}-description` : undefined,
);
const describedBy = computed(() => {
  const parts = [attrs['aria-describedby'] as string | undefined, descriptionId.value].filter(
    Boolean,
  );
  return parts.length ? parts.join(' ') : undefined;
});

function toggle() {
  if (props.disabled) return;
  model.value = !model.value;
}
</script>

<template>
  <div :class="cn('flex items-start justify-between gap-4', containerClassName)">
    <div v-if="label !== undefined" class="min-w-0">
      <label
        :for="ids.controlId"
        :class="
          cn(
            hideLabel
              ? 'sr-only'
              : 'block cursor-pointer text-sm font-medium leading-5 text-foreground',
          )
        "
      >
        {{ label }}
      </label>
      <p
        v-if="description"
        :id="descriptionId"
        class="mt-0.5 text-sm leading-normal text-muted-foreground"
      >
        {{ description }}
      </p>
    </div>
    <button
      v-bind="attrs"
      :id="ids.controlId"
      type="button"
      role="switch"
      :aria-checked="model ? 'true' : 'false'"
      :aria-label="label === undefined ? (attrs['aria-label'] as string | undefined) : undefined"
      :aria-describedby="describedBy"
      :disabled="disabled"
      :class="
        cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-input',
          'transition-colors duration-150 motion-reduce:transition-none',
          model && 'bg-primary',
          'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          'disabled:cursor-not-allowed disabled:opacity-50',
        )
      "
      @click="toggle"
    >
      <span
        :class="
          cn(
            'pointer-events-none block size-5 rounded-full bg-surface shadow-sm',
            'transition-transform duration-150 motion-reduce:transition-none',
            model && 'translate-x-5',
          )
        "
      />
    </button>
  </div>
</template>
