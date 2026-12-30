<script setup lang="ts">
import { computed } from 'vue';
import { cn } from '@/lib/cn';
import {
  ERROR_CLASSES,
  FIELD_MESSAGE_CLASSES,
  HINT_CLASSES,
  buildDescribedBy,
  useVueFieldIds,
} from './field';

interface VueRadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    label: string;
    options: readonly VueRadioOption[];
    hideLabel?: boolean;
    name?: string;
    disabled?: boolean;
    required?: boolean;
    orientation?: 'vertical' | 'horizontal';
    hint?: string;
    error?: string;
    id?: string;
    containerClassName?: string;
  }>(),
  { hideLabel: false, disabled: false, required: false, orientation: 'vertical' },
);

const model = defineModel<string>();
const emit = defineEmits<{ change: [value: string] }>();
const ids = useVueFieldIds(() => props.id, 'radio-group');
const describedBy = computed(() => buildDescribedBy(undefined, props.hint, props.error, ids));
const groupClasses = computed(() =>
  props.orientation === 'horizontal' ? 'flex flex-wrap gap-x-6 gap-y-3' : 'flex flex-col gap-3',
);
const generatedName = `radio-${ids.controlId}`;

function onChange(value: string) {
  model.value = value;
  emit('change', value);
}
</script>

<template>
  <div :class="cn('w-full', containerClassName)">
    <fieldset
      :id="ids.controlId"
      role="radiogroup"
      :aria-labelledby="ids.labelId"
      :aria-describedby="describedBy"
      :aria-invalid="error ? 'true' : undefined"
      :aria-required="required || undefined"
      :disabled="disabled"
      class="min-w-0 border-0 p-0"
    >
      <legend
        :id="ids.labelId"
        :class="cn(hideLabel ? 'sr-only' : 'mb-2 block text-sm font-medium text-foreground')"
      >
        {{ label }}
      </legend>
      <div :class="groupClasses">
        <div v-for="option in options" :key="option.value" class="flex items-start gap-3">
          <input
            :id="`${ids.controlId}-${option.value}`"
            type="radio"
            :name="name ?? generatedName"
            :value="option.value"
            :checked="model === option.value"
            :disabled="option.disabled"
            :aria-describedby="
              option.description ? `${ids.controlId}-${option.value}-description` : undefined
            "
            class="relative mt-0.5 size-5 shrink-0 cursor-pointer rounded-full border border-input accent-primary transition-colors duration-150 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
            @change="onChange(option.value)"
          />
          <div class="min-w-0">
            <label
              :for="`${ids.controlId}-${option.value}`"
              :class="
                cn(
                  'block text-sm font-medium leading-5 text-foreground',
                  option.disabled ? 'cursor-not-allowed text-muted-foreground' : 'cursor-pointer',
                )
              "
            >
              {{ option.label }}
            </label>
            <p
              v-if="option.description"
              :id="`${ids.controlId}-${option.value}-description`"
              class="mt-0.5 text-sm leading-normal text-muted-foreground"
            >
              {{ option.description }}
            </p>
          </div>
        </div>
      </div>
    </fieldset>
    <div v-if="hint || error" :class="FIELD_MESSAGE_CLASSES">
      <p v-if="hint" :id="ids.hintId" :class="HINT_CLASSES">{{ hint }}</p>
      <p v-if="error" :id="ids.errorId" :class="ERROR_CLASSES">{{ error }}</p>
    </div>
  </div>
</template>
