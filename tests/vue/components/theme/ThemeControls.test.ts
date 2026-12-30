import { h } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ThemeControls from '@/vue/components/theme/ThemeControls.vue';
import ThemeProvider from '@/vue/providers/ThemeProvider.vue';
import { expectNoAxeViolations } from '@/test/axe';

function mountControls() {
  return mount(ThemeProvider, { slots: { default: () => h(ThemeControls) } });
}

describe('Vue ThemeControls', () => {
  it('switches color mode and palette from the header menus', async () => {
    const wrapper = mountControls();
    const modeButton = wrapper.get('button[aria-label="Color mode: system"]');
    await modeButton.trigger('click');
    expect(wrapper.find('[role="menu"]').exists()).toBe(true);
    const darkItem = wrapper
      .findAll('[role="menuitemcheckbox"]')
      .find((item) => item.text().includes('Dark'));
    await darkItem!.trigger('click');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(wrapper.find('button[aria-label="Color mode: dark"]').exists()).toBe(true);
  });

  it('offers all 24 palettes and selects one', async () => {
    const wrapper = mountControls();
    const paletteButton = wrapper.get('button[aria-label^="Color palette:"]');
    await paletteButton.trigger('click');
    expect(wrapper.findAll('[role="menuitemcheckbox"]')).toHaveLength(24);
    const cobalt = wrapper
      .findAll('[role="menuitemcheckbox"]')
      .find((item) => item.text().includes('Cobalt'));
    await cobalt!.trigger('click');
    expect(document.documentElement.dataset.palette).toBe('blue-cobalt');
    expect(wrapper.find('button[aria-label^="Color palette: Cobalt"]').exists()).toBe(true);
  });

  it('has no axe violations while a menu is open', async () => {
    const wrapper = mountControls();
    await wrapper.get('button[aria-label^="Color palette:"]').trigger('click');
    await expectNoAxeViolations(wrapper.element);
    expect(wrapper.text()).toContain('Cobalt');
  });
});
