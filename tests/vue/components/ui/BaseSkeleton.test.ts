import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseSkeleton from '@/vue/components/ui/BaseSkeleton.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseSkeleton', () => {
  it('renders all variants, sizes, and modes as hidden placeholders', async () => {
    const wrapper = mount(BaseSkeleton, {
      props: { variant: 'title', size: 'lg', mode: 'block' },
    });
    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.classes()).toContain('h-9');
    expect(wrapper.classes()).toContain('animate-pulse');
    await expectNoAxeViolations(wrapper.element);

    await wrapper.setProps({ variant: 'circle', size: 'sm', mode: 'inline' });
    expect(wrapper.element.tagName).toBe('SPAN');
    expect(wrapper.classes()).toContain('rounded-full');

    await wrapper.setProps({ variant: 'rect', size: 'md', mode: 'block' });
    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.classes()).toContain('h-32');

    await wrapper.setProps({ variant: 'text', size: 'sm', mode: 'inline' });
    expect(wrapper.classes()).toContain('w-24');
    await wrapper.setProps({ variant: 'title', size: 'sm', mode: 'inline' });
    expect(wrapper.classes()).toContain('w-40');
    await wrapper.setProps({ variant: 'rect', size: 'lg', mode: 'inline' });
    expect(wrapper.classes()).toContain('w-40');
    await wrapper.setProps({ variant: 'text', size: 'md', mode: 'block' });
    expect(wrapper.classes()).toContain('w-full');
  });
});
