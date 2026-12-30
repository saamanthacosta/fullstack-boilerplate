<script setup lang="ts">
import { computed, ref, useAttrs, watchEffect } from 'vue';
import { cn } from '@/lib/cn';
import { ERROR_CLASSES, useVueFieldIds } from './field';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    hideLabel?: boolean;
    description?: string;
    error?: string;
    id?: string;
    disabled?: boolean;
    indeterminate?: boolean;
    containerClassName?: string;
  }>(),
  { hideLabel: false, disabled: false, indeterminate: false },
);

const model = defineModel<boolean>({ default: false });
const attrs = useAttrs();
const inputRef = ref<HTMLInputElement | null>(null);
const ids = useVueFieldIds(() => props.id, 'checkbox');
const descriptionId = computed(() => `${ids.controlId}-description`);
const describedBy = computed(() => {
  const value = [
    attrs['aria-describedby'] as string | undefined,
    props.description ? descriptionId.value : undefined,
    props.error ? ids.errorId : undefined,
  ]
    .filter(Boolean)
    .join(' ');
  return value || undefined;
});

watchEffect(() => {
  if (inputRef.value) inputRef.value.indeterminate = props.indeterminate;
});

function onChange(event: Event) {
  model.value = (event.target as HTMLInputElement).checked;
}
</script>

<template>
  <div :class="cn('w-full', containerClassName)">
    <div class="flex items-start gap-3">
      <input
        v-bind="attrs"
        ref="inputRef"
        :id="ids.controlId"
        type="checkbox"
        :checked="model"
        :disabled="disabled"
        :aria-describedby="describedBy"
        :aria-invalid="error ? 'true' : undefined"
        :class="
          cn(
            'relative mt-0.5 size-5 shrink-0 cursor-pointer rounded border border-input bg-background accent-primary',
            'transition-colors duration-150 motion-reduce:transition-none',
            'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-destructive',
          )
        "
        @change="onChange"
      />
      <div class="min-w-0">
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
        <p v-if="error" :id="ids.errorId" :class="cn('mt-1', ERROR_CLASSES)">{{ error }}</p>
      </div>
    </div>
  </div>
</template>
