import { beforeEach, describe, expect, it } from 'vitest';
import { resetUiStore, useUiStore } from '@/stores/uiStore';

describe('useUiStore', () => {
  beforeEach(() => {
    resetUiStore();
  });

  it('toggles, sets, and closes the mobile navigation', () => {
    expect(useUiStore.getState().mobileNavOpen).toBe(false);
    useUiStore.getState().toggleMobileNav();
    expect(useUiStore.getState().mobileNavOpen).toBe(true);
    useUiStore.getState().closeMobileNav();
    expect(useUiStore.getState().mobileNavOpen).toBe(false);
    useUiStore.getState().setMobileNavOpen(true);
    expect(useUiStore.getState().mobileNavOpen).toBe(true);
    resetUiStore();
    expect(useUiStore.getState().mobileNavOpen).toBe(false);
  });
});
