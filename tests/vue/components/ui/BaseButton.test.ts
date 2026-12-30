import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseButton from '@/vue/components/ui/BaseButton.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseButton', () => {
  it('renders variants, sizes, text content, and icons', async () => {
    const wrapper = mount(BaseButton, {
      props: {
        variant: 'secondary',
        size: 'lg',
        leadingIcon: 'Plus',
        trailingIcon: 'ArrowRight',
      },
      slots: { default: () => 'Add project' },
    });
    expect(wrapper.attributes('type')).toBe('button');
    expect(wrapper.classes()).toContain('bg-secondary');
    expect(wrapper.findAll('svg')).toHaveLength(2);
    await expectNoAxeViolations(wrapper.element);

    for (const variant of ['primary', 'outline', 'ghost', 'destructive'] as const) {
      await wrapper.setProps({ variant });
      expect(wrapper.attributes('class')).toBeTruthy();
    }
    for (const size of ['sm', 'md', 'lg'] as const) {
      await wrapper.setProps({ size });
      expect(wrapper.attributes('class')).toBeTruthy();
    }
  });

  it('supports icon-only buttons and emits clicks unless loading or disabled', async () => {
    const wrapper = mount(BaseButton, {
      props: { icon: 'X', size: 'touch' },
      attrs: { 'aria-label': 'Close' },
    });
    expect(wrapper.classes()).toContain('size-11');
    expect(wrapper.find('svg').exists()).toBe(true);
    await wrapper.trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);

    await wrapper.setProps({ size: 'compact' });
    expect(wrapper.classes()).toContain('size-9');

    await wrapper.setProps({ loading: true, icon: 'X' });
    expect(wrapper.attributes('aria-disabled')).toBe('true');
    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(wrapper.find('.animate-spin').exists()).toBe(true);
    await wrapper.trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);

    await wrapper.setProps({ loading: false, disabled: true, icon: undefined });
    await wrapper.trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);
  });

  it('renders loading text buttons with leading icon hidden', async () => {
    const wrapper = mount(BaseButton, {
      props: { loading: true, leadingIcon: 'Check', size: 'md', type: 'submit' },
      slots: { default: () => 'Saving' },
    });
    expect(wrapper.text()).toBe('Saving');
    expect(wrapper.find('.animate-spin').exists()).toBe(true);
    expect(wrapper.attributes('type')).toBe('submit');
    await wrapper.setProps({ loading: false, leadingIcon: undefined });
    expect(wrapper.find('svg').exists()).toBe(false);
  });
});
