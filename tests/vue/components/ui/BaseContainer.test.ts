import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseContainer from '@/vue/components/ui/BaseContainer.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseContainer', () => {
  it('renders sizes and semantic elements', async () => {
    const wrapper = mount(BaseContainer, {
      props: { as: 'main', size: 'sm' },
      slots: { default: () => 'Content' },
    });
    expect(wrapper.element.tagName).toBe('MAIN');
    expect(wrapper.classes()).toContain('max-w-3xl');
    await expectNoAxeViolations(wrapper.element);
    for (const [size, expected] of [
      ['md', 'max-w-5xl'],
      ['lg', 'max-w-6xl'],
      ['xl', 'max-w-7xl'],
      ['full', 'max-w-none'],
    ] as const) {
      await wrapper.setProps({ size });
      expect(wrapper.classes()).toContain(expected);
    }
  });
});
