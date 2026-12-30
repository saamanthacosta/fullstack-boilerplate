import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseRadioGroup from '@/vue/components/ui/BaseRadioGroup.vue';
import { expectNoAxeViolations } from '@/test/axe';

const OPTIONS = [
  { value: 'private', label: 'Private', description: 'Only invited members.' },
  { value: 'team', label: 'Team', description: 'Everyone in your org.' },
  { value: 'public', label: 'Public', disabled: true },
];

describe('Vue BaseRadioGroup', () => {
  it('selects an option and exposes group semantics', async () => {
    const wrapper = mount(BaseRadioGroup, {
      props: {
        label: 'Workspace visibility',
        options: OPTIONS,
        modelValue: 'private',
        name: 'visibility',
        required: true,
        orientation: 'horizontal',
        hint: 'Choose one.',
        error: 'Required.',
        id: 'visibility',
        containerClassName: 'container',
      },
    });
    const group = wrapper.get('[role="radiogroup"]');
    expect(group.attributes('id')).toBe('visibility');
    expect(group.attributes('aria-required')).toBe('true');
    expect(group.attributes('aria-invalid')).toBe('true');
    expect(group.attributes('aria-describedby')).toContain('hint');
    expect(wrapper.get('fieldset > div').classes()).toContain('flex');
    expect(wrapper.get('input[value="private"]').attributes('checked')).toBeDefined();
    expect(wrapper.find('input[value="public"]').attributes('disabled')).toBeDefined();
    expect(wrapper.get('#visibility-team-description').text()).toContain('Everyone');

    await wrapper.get('input[value="team"]').setValue(true);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['team']);
    expect(wrapper.emitted('change')?.[0]).toEqual(['team']);
    await expectNoAxeViolations(wrapper.element);
  });

  it('supports hidden labels, disabled groups, and vertical orientation', () => {
    const wrapper = mount(BaseRadioGroup, {
      props: {
        label: 'Hidden group',
        hideLabel: true,
        disabled: true,
        orientation: 'vertical',
        options: [{ value: 'a', label: 'A' }],
      },
    });
    expect(wrapper.get('legend').classes()).toContain('sr-only');
    expect(wrapper.get('fieldset > div').classes()).toContain('flex-col');
    expect(wrapper.get('[role="radiogroup"]').attributes('disabled')).toBeDefined();
  });
});
