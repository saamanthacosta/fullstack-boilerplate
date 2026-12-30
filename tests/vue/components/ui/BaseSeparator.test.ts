import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseSeparator from '@/vue/components/ui/BaseSeparator.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseSeparator', () => {
  it('is decorative by default and semantic when requested', async () => {
    const wrapper = mount(BaseSeparator);
    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.attributes('role')).toBeUndefined();
    expect(wrapper.classes()).toContain('h-px');
    await expectNoAxeViolations(wrapper.element);

    await wrapper.setProps({ semantic: true, orientation: 'vertical' });
    expect(wrapper.attributes('role')).toBe('separator');
    expect(wrapper.attributes('aria-orientation')).toBe('vertical');
    expect(wrapper.classes()).toContain('w-px');

    await wrapper.setProps({ orientation: 'horizontal' });
    expect(wrapper.attributes('aria-orientation')).toBeUndefined();
  });
});
