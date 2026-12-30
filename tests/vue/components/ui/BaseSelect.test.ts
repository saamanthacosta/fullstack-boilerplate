import { h } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseSelect from '@/vue/components/ui/BaseSelect.vue';
import { expectNoAxeViolations } from '@/test/axe';

const OPTIONS = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte', disabled: true },
];

describe('Vue BaseSelect', () => {
  it('renders options and emits model changes', async () => {
    const wrapper = mount(BaseSelect, {
      props: {
        label: 'Framework',
        placeholder: 'Choose one',
        options: OPTIONS,
        hint: 'Pick one.',
        error: 'Required.',
        id: 'framework',
        labelClassName: 'label',
        containerClassName: 'container',
      },
    });
    const select = wrapper.get('select');
    expect(select.attributes('id')).toBe('framework');
    expect(select.attributes('aria-invalid')).toBe('true');
    expect(select.attributes('aria-describedby')).toContain('hint');
    expect(select.findAll('option')).toHaveLength(4);
    expect(select.find('option[value="svelte"]').attributes('disabled')).toBeDefined();
    await expectNoAxeViolations(wrapper.element);

    await select.setValue('vue');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['vue']);
    expect(wrapper.emitted('change')?.[0]).toEqual(['vue']);
  });

  it('supports groups, aria-label, hidden labels, disabled and required', async () => {
    const groups = [{ label: 'Frontend', options: OPTIONS }];
    const wrapper = mount({
      render: () =>
        h('div', [
          h(BaseSelect, {
            'aria-label': 'Stack',
            placeholder: 'Choose',
            groups,
          }),
          h(BaseSelect, {
            label: 'Hidden',
            hideLabel: true,
            placeholder: 'Hidden',
            options: OPTIONS,
            disabled: true,
            required: true,
          }),
        ]),
    });
    expect(wrapper.findAll('select')[0].attributes('aria-label')).toBe('Stack');
    expect(wrapper.find('optgroup').attributes('label')).toBe('Frontend');
    expect(wrapper.get('label').classes()).toContain('sr-only');
    expect(wrapper.findAll('select')[1].attributes('disabled')).toBeDefined();
    expect(wrapper.findAll('select')[1].attributes('required')).toBeDefined();
    expect(wrapper.findAll('select')[1].attributes('aria-labelledby')).toBeTruthy();
  });
});
