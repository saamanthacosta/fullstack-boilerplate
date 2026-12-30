import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseIcon from '@/vue/components/ui/BaseIcon.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseIcon', () => {
  it('renders decorative and labeled icons with size controls', async () => {
    const wrapper = mount(BaseIcon, {
      props: { name: 'Info', size: 'lg', strokeWidth: 1.5, class: 'extra' },
    });
    const svg = wrapper.find('svg');
    expect(svg.attributes('aria-hidden')).toBe('true');
    expect(svg.attributes('width')).toBe('24');
    expect(svg.attributes('stroke-width')).toBe('1.5');
    expect(svg.classes()).toContain('size-6');
    await expectNoAxeViolations(wrapper.element);

    await wrapper.setProps({ name: 'Palette', label: 'Color palette', size: 'xs' });
    expect(wrapper.find('svg').attributes('role')).toBe('img');
    expect(wrapper.find('svg').attributes('aria-label')).toBe('Color palette');
    await wrapper.setProps({ label: undefined, size: 'md', decorative: true });
    expect(wrapper.find('svg').attributes('aria-hidden')).toBe('true');
    await wrapper.setProps({ size: 'sm', decorative: false, label: 'Named' });
    expect(wrapper.find('svg').attributes('aria-label')).toBe('Named');
  });
});
