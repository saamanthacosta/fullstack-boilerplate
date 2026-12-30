<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { cn } from '@/lib/cn';
import BaseButton from './BaseButton.vue';
import BaseLoader from './BaseLoader.vue';
import BaseTypography from './BaseTypography.vue';

type VueModalSize = 'sm' | 'md' | 'lg';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description?: string;
    closeLabel: string;
    size?: VueModalSize;
    loading?: boolean;
    loadingLabel?: string;
  }>(),
  { size: 'md', loading: false },
);

const emit = defineEmits<{ 'update:open': [open: boolean] }>();

const titleId = useId();
const descriptionId = useId();
const contentRef = ref<HTMLDivElement | null>(null);
const openerRef = ref<HTMLElement | null>(null);
let previousOverflow = '';

const SIZES: Record<VueModalSize, string> = {
  sm: 'lg:max-w-md',
  md: 'lg:max-w-xl',
  lg: 'lg:max-w-3xl',
};

const CONTENT_CLASSES = [
  'modal-content fixed z-50 flex flex-col border-border bg-surface text-foreground shadow-2xl outline-none',
  'inset-y-0 right-0 h-dvh w-full max-w-md border-l',
  'lg:inset-auto lg:left-1/2 lg:top-1/2 lg:h-auto lg:max-h-[calc(100dvh-2rem)] lg:w-[calc(100%-2rem)] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-xl lg:border',
].join(' ');

function restore() {
  document.body.style.overflow = previousOverflow;
  const opener = openerRef.value;
  openerRef.value = null;
  if (opener?.isConnected) opener.focus();
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      openerRef.value =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      await nextTick();
      contentRef.value?.focus();
    } else {
      restore();
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (props.open) restore();
});

function requestClose() {
  if (props.loading) return;
  emit('update:open', false);
}

function focusableElements(): HTMLElement[] {
  if (!contentRef.value) return [];
  return Array.from(
    contentRef.value.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => element.getAttribute('aria-hidden') !== 'true');
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault();
    requestClose();
    return;
  }
  if (event.key !== 'Tab') return;
  const stops = focusableElements();
  if (stops.length === 0) {
    event.preventDefault();
    return;
  }
  const first = stops[0];
  const last = stops[stops.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || active === contentRef.value)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}
</script>

<template>
  <Teleport v-if="open" to="body">
    <div
      class="modal-overlay fixed inset-0 z-40 bg-overlay"
      data-state="open"
      aria-hidden="true"
      @click="requestClose"
    />
    <div
      ref="contentRef"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      :aria-describedby="description ? descriptionId : undefined"
      :aria-busy="loading ? 'true' : undefined"
      :class="cn(CONTENT_CLASSES, SIZES[size])"
      data-state="open"
      tabindex="-1"
      @keydown="onKeydown"
    >
      <div
        class="flex shrink-0 items-start justify-between gap-3 border-b border-border p-4 sm:p-5"
      >
        <div class="min-w-0 flex-1 space-y-1">
          <BaseTypography
            variant="heading"
            :level="2"
            :id="titleId"
            class="whitespace-normal break-words"
          >
            {{ title }}
          </BaseTypography>
          <BaseTypography
            v-if="description"
            variant="body"
            :id="descriptionId"
            class="whitespace-normal break-words text-muted-foreground"
          >
            {{ description }}
          </BaseTypography>
          <slot name="header" />
        </div>
        <BaseButton
          icon="X"
          :aria-label="closeLabel"
          variant="ghost"
          size="compact"
          :loading="loading"
          class="-mr-1 mt-0.5 shrink-0"
          @click="requestClose"
        />
      </div>
      <div class="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
        <BaseLoader
          v-if="loading && loadingLabel"
          :label="loadingLabel"
          mode="block"
          class="mb-4"
        />
        <slot />
      </div>
      <div
        v-if="$slots.footer"
        class="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border p-4 sm:p-5"
      >
        <slot name="footer" />
      </div>
    </div>
  </Teleport>
</template>
