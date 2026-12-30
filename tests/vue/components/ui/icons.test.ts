import { h } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { VUE_ICONS, type VueIconName } from '@/vue/components/ui/icons';
import BaseIcon from '@/vue/components/ui/BaseIcon.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue icon registry', () => {
  it('registers all icons and renders each through BaseIcon', async () => {
    const names = Object.keys(VUE_ICONS) as VueIconName[];
    expect(names).toContain('Check');
    expect(names).toContain('Palette');
    for (const name of names) {
      const wrapper = mount(h(BaseIcon, { name }));
      expect(wrapper.find('svg').exists()).toBe(true);
      if (name === 'Info') await expectNoAxeViolations(wrapper.element);
      wrapper.unmount();
    }
  });
});
