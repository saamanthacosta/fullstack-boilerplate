<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { cn } from '@/lib/cn';
import BaseIcon from './BaseIcon.vue';
import type { VueIconName } from './icons';
import {
  ERROR_CLASSES,
  FIELD_LABEL_CLASSES,
  FIELD_MESSAGE_CLASSES,
  HINT_CLASSES,
  buildDescribedBy,
  fieldStateClasses,
  useVueFieldIds,
} from './field';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label?: string;
    hideLabel?: boolean;
    hint?: string;
    error?: string;
    id?: string;
    disabled?: boolean;
    readOnly?: boolean;
    leadingIcon?: VueIconName;
    containerClassName?: string;
    labelClassName?: string;
  }>(),
  { hideLabel: false, disabled: false, readOnly: false },
);

const attrs = useAttrs();
const ids = useVueFieldIds(() => props.id, 'input');
const describedBy = computed(() =>
  buildDescribedBy(attrs['aria-describedby'] as string | undefined, props.hint, props.error, ids),
);
const inputClasses = computed(() =>
  cn(
    'w-full min-h-11 rounded-lg border py-2 text-sm shadow-xs transition-colors motion-reduce:transition-none',
    'placeholder:text-muted-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    'disabled:focus-visible:outline-none',
    props.leadingIcon ? 'pl-10' : 'pl-3',
    'pr-3',
    fieldStateClasses({
      disabled: props.disabled,
      readOnly: props.readOnly,
      error: Boolean(props.error),
    }),
  ),
);
</script>

<template>
  <div :class="cn('w-full', containerClassName)">
    <label
      v-if="label !== undefined"
      :for="ids.controlId"
      :class="cn(hideLabel ? 'sr-only' : FIELD_LABEL_CLASSES, labelClassName)"
    >
      {{ label }}
    </label>
    <div class="relative">
      <BaseIcon
        v-if="leadingIcon"
        :name="leadingIcon"
        size="sm"
        class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
      <input
        v-bind="attrs"
        :id="ids.controlId"
        :disabled="disabled || undefined"
        :readonly="readOnly || undefined"
        :aria-describedby="describedBy"
        :aria-invalid="error ? 'true' : undefined"
        :class="inputClasses"
      />
      <span v-if="$slots.trailingAction" class="absolute inset-y-0 right-1 flex items-center">
        <slot name="trailingAction" />
      </span>
    </div>
    <div v-if="hint || error" :class="FIELD_MESSAGE_CLASSES">
      <p v-if="hint" :id="ids.hintId" :class="HINT_CLASSES">{{ hint }}</p>
      <p v-if="error" :id="ids.errorId" :class="ERROR_CLASSES">{{ error }}</p>
    </div>
  </div>
</template>
