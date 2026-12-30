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
import BaseIcon from './BaseIcon.vue';

defineOptions({ inheritAttrs: false });

interface VueSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}
interface VueSelectGroup {
  label: string;
  options: readonly VueSelectOption[];
}

const props = withDefaults(
  defineProps<{
    options?: readonly VueSelectOption[];
    groups?: readonly VueSelectGroup[];
    placeholder: string;
    label?: string;
    hideLabel?: boolean;
    hint?: string;
    error?: string;
    id?: string;
    name?: string;
    disabled?: boolean;
    required?: boolean;
    containerClassName?: string;
    labelClassName?: string;
  }>(),
  { hideLabel: false, disabled: false, required: false },
);

const model = defineModel<string>();
const emit = defineEmits<{ change: [value: string] }>();
const attrs = useAttrs();
const ids = useVueFieldIds(() => props.id, 'trigger');
const describedBy = computed(() =>
  buildDescribedBy(attrs['aria-describedby'] as string | undefined, props.hint, props.error, ids),
);
const triggerClasses = computed(() =>
  cn(
    'flex w-full min-h-11 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm shadow-xs',
    'transition-colors motion-reduce:transition-none',
    'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    'disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-muted-foreground',
    fieldStateClasses({ disabled: props.disabled, error: Boolean(props.error) }),
  ),
);

function onChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value;
  model.value = value;
  emit('change', value);
}
</script>

<template>
  <div :class="cn('w-full', containerClassName)">
    <label
      v-if="label !== undefined"
      :for="ids.controlId"
      :id="ids.labelId"
      :class="cn(hideLabel ? 'sr-only' : FIELD_LABEL_CLASSES, labelClassName)"
    >
      {{ label }}
    </label>
    <div class="relative">
      <select
        v-bind="attrs"
        :id="ids.controlId"
        :value="model ?? ''"
        :name="name"
        :disabled="disabled"
        :required="required"
        :aria-describedby="describedBy"
        :aria-invalid="error ? 'true' : undefined"
        :aria-labelledby="label !== undefined && !attrs['aria-label'] ? ids.labelId : undefined"
        :class="cn(triggerClasses, 'appearance-none pr-9')"
        @change="onChange"
      >
        <option disabled value="">{{ placeholder }}</option>
        <template v-if="options">
          <option
            v-for="option in options"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
          >
            {{ option.label }}
          </option>
        </template>
        <optgroup v-for="group in groups ?? []" :key="group.label" :label="group.label">
          <option
            v-for="option in group.options"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
          >
            {{ option.label }}
          </option>
        </optgroup>
      </select>
      <BaseIcon
        name="ChevronDown"
        size="sm"
        class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
    </div>
    <div v-if="hint || error" :class="FIELD_MESSAGE_CLASSES">
      <p v-if="hint" :id="ids.hintId" :class="HINT_CLASSES">{{ hint }}</p>
      <p v-if="error" :id="ids.errorId" :class="ERROR_CLASSES">{{ error }}</p>
    </div>
  </div>
</template>
