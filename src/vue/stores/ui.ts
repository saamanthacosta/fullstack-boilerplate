import { defineStore } from 'pinia';
import { ref } from 'vue';

/** Pinia UI store for the Vue app (mirrors the React Zustand store). */
export const useUiStore = defineStore('ui', () => {
  const mobileNavOpen = ref(false);

  function setMobileNavOpen(open: boolean): void {
    mobileNavOpen.value = open;
  }

  function toggleMobileNav(): void {
    mobileNavOpen.value = !mobileNavOpen.value;
  }

  function closeMobileNav(): void {
    mobileNavOpen.value = false;
  }

  return { mobileNavOpen, setMobileNavOpen, toggleMobileNav, closeMobileNav };
});
