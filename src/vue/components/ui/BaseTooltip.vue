<script setup lang="ts">
import { ref, useId } from 'vue';
import { cn } from '@/lib/cn';

const props = withDefaults(
  defineProps<{
    content: string;
    side?: 'top' | 'right' | 'bottom' | 'left';
    align?: 'start' | 'center' | 'end';
    delayDuration?: number;
  }>(),
  { side: 'top', align: 'center', delayDuration: 250 },
);

const tooltipId = useId();
const visible = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
let hideTimer: ReturnType<typeof setTimeout> | undefined;

function clearTimers() {
  clearTimeout(timer);
  clearTimeout(hideTimer);
  timer = undefined;
  hideTimer = undefined;
}

function show() {
  clearTimeout(hideTimer);
  clearTimeout(timer);
  timer = setTimeout(() => {
    visible.value = true;
  }, props.delayDuration);
}

function hide() {
  clearTimeout(timer);
  timer = undefined;
  hideTimer = setTimeout(() => {
    visible.value = false;
  }, 80);
}

function hideNow() {
  clearTimers();
  visible.value = false;
}

const SIDES = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
} as const;
</script>

<template>
  <span
    class="relative inline-flex"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="hide"
    @keydown.escape="hideNow"
  >
    <slot />
    <span
      v-if="visible"
      :id="tooltipId"
      role="tooltip"
      :data-side="side"
      :data-align="align"
      :class="
        cn(
          'pointer-events-none absolute z-50 w-max max-w-xs rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs leading-normal text-foreground shadow-lg',
          SIDES[side],
        )
      "
    >
      {{ content }}
    </span>
  </span>
</template>
