import { h } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseInput from '@/vue/components/ui/BaseInput.vue';
import BaseButton from '@/vue/components/ui/BaseButton.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseInput', () => {
  it('wires label, hint, error, icons, and trailing actions', async () => {
    const wrapper = mount(BaseInput, {
      props: {
        id: 'email',
        label: 'Email address',
        hint: 'We never share it.',
        error: 'Enter a valid email.',
        leadingIcon: 'Mail',
        placeholder: 'ada@example.com',
        containerClassName: 'container',
        labelClassName: 'label',
      },
      slots: {
        trailingAction: () => h(BaseButton, { icon: 'X', 'aria-label': 'Clear', size: 'compact' }),
      },
    });
    const input = wrapper.get('input');
    expect(input.attributes('id')).toBe('email');
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toContain('hint');
    expect(wrapper.text()).toContain('We never share it.');
    expect(wrapper.text()).toContain('Enter a valid email.');
    expect(wrapper.find('svg').exists()).toBe(true);
    expect(wrapper.find('button[aria-label="Clear"]').exists()).toBe(true);
    expect(input.classes()).toContain('pl-10');
    await expectNoAxeViolations(wrapper.element);
  });

  it('supports aria-label, hidden labels, disabled, read-only, and external descriptions', async () => {
    const wrapper = mount({
      render: () => h(BaseInput, { 'aria-label': 'Search', 'aria-describedby': 'external' }),
    });
    expect(wrapper.get('input').attributes('aria-label')).toBe('Search');
    expect(wrapper.get('input').attributes('aria-describedby')).toBe('external');
    expect(wrapper.get('input').classes()).toContain('pl-3');

    const states = mount({
      render: () =>
        h('div', [
          h('p', { id: 'note' }, 'Note'),
          h(BaseInput, {
            label: 'Hidden',
            hideLabel: true,
            disabled: true,
            hint: 'Hint',
            'aria-describedby': 'note',
          }),
          h(BaseInput, { label: 'Read only', readOnly: true }),
        ]),
    });
    expect(states.get('label').classes()).toContain('sr-only');
    expect(states.findAll('input')[0].attributes('disabled')).toBeDefined();
    expect(states.findAll('input')[0].attributes('aria-describedby')).toContain('note');
    expect(states.findAll('input')[1].attributes('readonly')).toBeDefined();
  });
});
