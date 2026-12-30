import { h } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseSwitch from '@/vue/components/ui/BaseSwitch.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseSwitch', () => {
  it('toggles and describes labeled switches', async () => {
    const wrapper = mount(BaseSwitch, {
      props: {
        label: 'Product updates',
        description: 'Once a month.',
        id: 'updates',
        containerClassName: 'container',
      },
    });
    const toggle = wrapper.get('[role="switch"]');
    expect(toggle.attributes('id')).toBe('updates');
    expect(toggle.attributes('aria-checked')).toBe('false');
    expect(toggle.attributes('aria-describedby')).toBe('updates-description');
    await toggle.trigger('click');
    expect(toggle.attributes('aria-checked')).toBe('true');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true]);
    expect(toggle.classes()).toContain('bg-primary');
    await expectNoAxeViolations(wrapper.element);
  });

  it('supports hidden labels, aria-only labels, disabled state, and external descriptions', async () => {
    const wrapper = mount({
      render: () =>
        h('div', [
          h('span', { id: 'desc' }, 'External'),
          h(BaseSwitch, {
            label: 'Hidden',
            hideLabel: true,
            description: 'Inside',
            'aria-describedby': 'desc',
          }),
          h(BaseSwitch, { 'aria-label': 'Notifications', disabled: true }),
        ]),
    });
    expect(wrapper.get('label').classes()).toContain('sr-only');
    expect(wrapper.findAll('[role="switch"]')[0].attributes('aria-describedby')).toContain('desc');
    const disabled = wrapper.findAll('[role="switch"]')[1];
    expect(disabled.attributes('aria-label')).toBe('Notifications');
    expect(disabled.attributes('disabled')).toBeDefined();
    await disabled.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});
