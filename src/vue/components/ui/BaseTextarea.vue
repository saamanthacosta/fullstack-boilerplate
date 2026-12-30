<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { cn } from '@/lib/cn';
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
    rows?: number;
    containerClassName?: string;
    labelClassName?: string;
  }>(),
  { hideLabel: false, disabled: false, readOnly: false, rows: 4 },
);

const attrs = useAttrs();
const ids = useVueFieldIds(() => props.id, 'textarea');
const describedBy = computed(() =>
  buildDescribedBy(attrs['aria-describedby'] as string | undefined, props.hint, props.error, ids),
);
const classes = computed(() =>
  cn(
    'w-full min-h-24 resize-y rounded-lg border px-3 py-2 text-sm whitespace-pre-wrap break-words shadow-xs',
    'transition-colors motion-reduce:transition-none',
    'placeholder:text-muted-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    'disabled:focus-visible:outline-none',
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
    <textarea
      v-bind="attrs"
      :id="ids.controlId"
      :rows="rows"
      :disabled="disabled || undefined"
      :readonly="readOnly || undefined"
      :aria-describedby="describedBy"
      :aria-invalid="error ? 'true' : undefined"
      :class="classes"
    />
    <div v-if="hint || error" :class="FIELD_MESSAGE_CLASSES">
      <p v-if="hint" :id="ids.hintId" :class="HINT_CLASSES">{{ hint }}</p>
      <p v-if="error" :id="ids.errorId" :class="ERROR_CLASSES">{{ error }}</p>
    </div>
  </div>
</template>
