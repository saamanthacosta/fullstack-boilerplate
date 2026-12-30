<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';
import { t } from '@/lib/i18n';
import BaseAlert from './ui/BaseAlert.vue';
import BaseButton from './ui/BaseButton.vue';

const emit = defineEmits<{ error: [error: Error] }>();
const error = ref<Error | null>(null);

onErrorCaptured((caught) => {
  const normalized = caught instanceof Error ? caught : new Error(String(caught));
  error.value = normalized;
  emit('error', normalized);
  return false;
});

function reset(): void {
  error.value = null;
}
</script>

<template>
  <slot v-if="!error" />
  <div v-else class="p-6">
    <BaseAlert tone="danger" :title="t('errors.title')">
      <p>{{ t('errors.body') }}</p>
      <div class="mt-3">
        <BaseButton variant="outline" size="sm" @click="reset">{{ t('errors.retry') }}</BaseButton>
      </div>
    </BaseAlert>
  </div>
</template>
