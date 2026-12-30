import { defineComponent, h, nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { PALETTE_STORAGE_KEY, type PaletteId } from '@/lib/palettes';
import ThemeProvider from '@/vue/providers/ThemeProvider.vue';
import {
  THEME_STORAGE_KEY,
  createThemeStore,
  listenForSystemTheme,
  useTheme,
} from '@/vue/providers/theme';
import { expectNoAxeViolations } from '@/test/axe';

const Consumer = defineComponent({
  setup() {
    const theme = useTheme();
    return () =>
      h('div', [
        h('span', { 'data-testid': 'theme' }, theme.theme.value),
        h('span', { 'data-testid': 'resolved' }, theme.resolvedTheme.value),
        h('span', { 'data-testid': 'palette' }, theme.palette.value),
        h('span', { 'data-testid': 'palette-name' }, theme.paletteDefinition.value.name),
        h('button', { type: 'button', onClick: () => theme.setTheme('dark') }, 'Dark'),
        h('button', { type: 'button', onClick: () => theme.setTheme('light') }, 'Light'),
        h('button', { type: 'button', onClick: () => theme.setTheme('system') }, 'System'),
        h('button', { type: 'button', onClick: () => theme.setPalette('blue-cobalt') }, 'Cobalt'),
        h(
          'button',
          { type: 'button', onClick: () => theme.setPalette('nope' as PaletteId) },
          'Invalid',
        ),
      ]);
  },
});

function mountProvider(props = {}) {
  return mount(ThemeProvider, { props, slots: { default: () => h(Consumer) } });
}

describe('Vue ThemeProvider', () => {
  it('applies and persists themes and palettes independently', async () => {
    const wrapper = mountProvider();
    expect(wrapper.get('[data-testid="theme"]').text()).toBe('system');
    expect(wrapper.get('[data-testid="palette"]').text()).toBe('green-forest');
    expect(document.documentElement.dataset.palette).toBe('green-forest');

    await wrapper.get('button:nth-of-type(1)').trigger('click');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await wrapper.get('button:nth-of-type(4)').trigger('click');
    expect(document.documentElement.dataset.palette).toBe('blue-cobalt');
    expect(window.localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('blue-cobalt');

    await wrapper.get('button:nth-of-type(2)').trigger('click');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.dataset.palette).toBe('blue-cobalt');

    await wrapper.get('button:nth-of-type(5)').trigger('click');
    expect(document.documentElement.dataset.palette).toBe('blue-cobalt');

    await wrapper.get('button:nth-of-type(3)').trigger('click');
    expect(wrapper.get('[data-testid="resolved"]').text()).toBe('light');
  });

  it('restores valid stored values and falls back for invalid ones', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    window.localStorage.setItem(PALETTE_STORAGE_KEY, 'red-cherry');
    const first = mountProvider();
    expect(first.get('[data-testid="theme"]').text()).toBe('dark');
    expect(first.get('[data-testid="palette"]').text()).toBe('red-cherry');
    expect(document.documentElement.dataset.palette).toBe('red-cherry');
    first.unmount();

    window.localStorage.setItem(THEME_STORAGE_KEY, 'sepia');
    window.localStorage.setItem(PALETTE_STORAGE_KEY, 'missing');
    const second = mountProvider({ defaultTheme: 'light', defaultPalette: 'purple-plum' });
    expect(second.get('[data-testid="theme"]').text()).toBe('light');
    expect(second.get('[data-testid="palette"]').text()).toBe('purple-plum');
  });

  it('supports storage failures and unavailable matchMedia', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const wrapper = mountProvider({ defaultTheme: 'dark', defaultPalette: 'purple-plum' });
    expect(wrapper.get('[data-testid="theme"]').text()).toBe('dark');
    getItem.mockRestore();
    setItem.mockRestore();

    const original = window.matchMedia;
    window.matchMedia = undefined as unknown as typeof window.matchMedia;
    const store = createThemeStore();
    expect(store.resolvedTheme.value).toBe('light');
    expect(listenForSystemTheme(store)).toBeTypeOf('function');
    window.matchMedia = original;
  });

  it('follows system color-scheme changes via matchMedia', async () => {
    let matches = false;
    let listener: (() => void) | undefined;
    const original = window.matchMedia;
    window.matchMedia = vi.fn((query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn((_event: string, next: () => void) => {
        listener = next;
      }),
      removeEventListener: vi.fn(),
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;

    const wrapper = mountProvider();
    expect(wrapper.get('[data-testid="resolved"]').text()).toBe('light');
    matches = true;
    listener?.();
    await nextTick();
    expect(wrapper.get('[data-testid="resolved"]').text()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    wrapper.unmount();
    window.matchMedia = original;
  });

  it('is accessible', async () => {
    const wrapper = mountProvider();
    await expectNoAxeViolations(wrapper.element);
  });
});
