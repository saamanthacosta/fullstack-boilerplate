import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { useTheme } from '@/vue/providers/theme';

describe('useTheme', () => {
  it('throws outside a ThemeProvider', () => {
    const Consumer = defineComponent({
      setup() {
        useTheme();
        return () => h('div');
      },
    });
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => mount(Consumer)).toThrow('useTheme must be used within a ThemeProvider.');
    consoleError.mockRestore();
  });
});
