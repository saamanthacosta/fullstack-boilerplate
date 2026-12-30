import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';
import { useUiStore } from '@/vue/stores/ui';

describe('Vue Pinia ui store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('toggles, sets, and closes the mobile navigation', () => {
    const store = useUiStore();
    expect(store.mobileNavOpen).toBe(false);
    store.toggleMobileNav();
    expect(store.mobileNavOpen).toBe(true);
    store.closeMobileNav();
    expect(store.mobileNavOpen).toBe(false);
    store.setMobileNavOpen(true);
    expect(store.mobileNavOpen).toBe(true);
  });
});
