import { h } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ThemePanel from '@/vue/components/theme/ThemePanel.vue';
import ThemeProvider from '@/vue/providers/ThemeProvider.vue';
import { PALETTE_STORAGE_KEY } from '@/lib/palettes';
import { expectNoAxeViolations } from '@/test/axe';

function mountPanel() {
  return mount(ThemeProvider, { slots: { default: () => h(ThemePanel) } });
}

describe('Vue ThemePanel', () => {
  it('renders every palette family and the selected palette summary', () => {
    const wrapper = mountPanel();
    expect(wrapper.text()).toContain('Forest · Classic · System');
    expect(wrapper.findAll('button[data-palette]')).toHaveLength(24);
    expect(wrapper.findAll('button[data-palette][aria-pressed="true"]')).toHaveLength(1);
    expect(wrapper.text()).toContain('Green / Forest');
  });

  it('selects a palette and switches mode independently', async () => {
    const wrapper = mountPanel();
    const cobalt = wrapper.find('button[data-palette="blue-cobalt"]');
    await cobalt.trigger('click');
    expect(cobalt.attributes('aria-pressed')).toBe('true');
    expect(document.documentElement.dataset.palette).toBe('blue-cobalt');
    expect(window.localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('blue-cobalt');
    expect(wrapper.text()).toContain('Cobalt · Bold · System');

    await wrapper.find('input[type="radio"][value="dark"]').setValue(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(wrapper.text()).toContain('Cobalt · Bold · Dark');
    expect(wrapper.text()).toContain('Blue / Cobalt');

    await wrapper.find('input[type="radio"][value="light"]').setValue(true);
    expect(wrapper.text()).toContain('Cobalt · Bold · Light');
  });

  it('switches to other palette families including neutral', async () => {
    const wrapper = mountPanel();
    await wrapper.find('button[data-palette="red-cherry"]').trigger('click');
    expect(document.documentElement.dataset.palette).toBe('red-cherry');
    await wrapper.find('button[data-palette="neutral-onyx"]').trigger('click');
    expect(document.documentElement.dataset.palette).toBe('neutral-onyx');
  });

  it('has no axe violations', async () => {
    const wrapper = mountPanel();
    await expectNoAxeViolations(wrapper.element);
  });
});
