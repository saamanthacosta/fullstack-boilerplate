<script setup lang="ts">
import { nextTick, ref, useId } from 'vue';
import BaseButton from './BaseButton.vue';
import BaseTypography from './BaseTypography.vue';

interface VueFormFieldError {
  fieldId: string;
  message: string;
}

const props = withDefaults(
  defineProps<{
    errors?: VueFormFieldError[];
    errorSummaryTitle: string;
    submitLabel: string;
    loading?: boolean;
    disabled?: boolean;
    submitVariant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  }>(),
  { errors: () => [], loading: false, disabled: false, submitVariant: 'primary' },
);

const emit = defineEmits<{ submit: [event: SubmitEvent] }>();
const headingId = useId();
const summaryRef = ref<HTMLDivElement | null>(null);
const submissionCount = ref(0);

async function handleSubmit(event: SubmitEvent) {
  if (props.loading || props.disabled) return;
  emit('submit', event);
  submissionCount.value += 1;
  if (props.errors.length > 0) {
    await nextTick();
    summaryRef.value?.focus();
  }
}
</script>

<template>
  <form
    novalidate
    :aria-busy="loading || undefined"
    :aria-disabled="disabled || undefined"
    @submit.prevent="handleSubmit"
  >
    <div
      v-if="errors.length > 0"
      ref="summaryRef"
      tabindex="-1"
      :aria-labelledby="headingId"
      class="mb-4 rounded-lg border border-destructive-border bg-destructive-surface p-4 text-sm focus:outline-solid focus:outline-2 focus:outline-offset-2 focus:outline-ring"
    >
      <BaseTypography variant="heading" :level="2" :id="headingId" class="mb-2 text-base">
        {{ errorSummaryTitle }}
      </BaseTypography>
      <ul class="list-disc space-y-1 pl-5">
        <li v-for="error in errors" :key="error.fieldId">
          <a
            :href="`#${error.fieldId}`"
            class="inline-flex min-h-6 items-center rounded-sm px-1 py-0.5 text-left text-primary underline underline-offset-2 hover:text-primary-hover focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {{ error.message }}
          </a>
        </li>
      </ul>
    </div>
    <slot />
    <div class="mt-4 flex flex-wrap items-center gap-2">
      <BaseButton type="submit" :variant="submitVariant" :loading="loading" :disabled="disabled">
        {{ submitLabel }}
      </BaseButton>
      <slot name="actions" />
    </div>
  </form>
</template>
