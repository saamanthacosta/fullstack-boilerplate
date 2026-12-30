import { h } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseTextarea from '@/vue/components/ui/BaseTextarea.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseTextarea', () => {
  it('wires label, hint, error, rows, and ids', async () => {
    const wrapper = mount(BaseTextarea, {
      props: {
        id: 'notes',
        label: 'Notes',
        hint: 'Optional.',
        error: 'Too short.',
        rows: 3,
        containerClassName: 'container',
        labelClassName: 'label',
      },
    });
    const textarea = wrapper.get('textarea');
    expect(textarea.attributes('id')).toBe('notes');
    expect(textarea.attributes('rows')).toBe('3');
    expect(textarea.attributes('aria-invalid')).toBe('true');
    expect(textarea.attributes('aria-describedby')).toContain('hint');
    expect(wrapper.text()).toContain('Too short.');
    await expectNoAxeViolations(wrapper.element);
  });

  it('supports aria-label, hidden labels, disabled, and read-only', () => {
    const wrapper = mount({
      render: () =>
        h('div', [
          h('p', { id: 'note' }, 'Note'),
          h(BaseTextarea, {
            'aria-label': 'Notes',
            'aria-describedby': 'note',
            error: 'Required.',
          }),
          h(BaseTextarea, { label: 'Hidden', hideLabel: true, disabled: true, hint: 'Hint' }),
          h(BaseTextarea, { label: 'Read only', readOnly: true }),
        ]),
    });
    const textareas = wrapper.findAll('textarea');
    expect(textareas[0].attributes('aria-label')).toBe('Notes');
    expect(textareas[0].attributes('aria-describedby')).toContain('note');
    expect(textareas[0].attributes('rows')).toBe('4');
    expect(wrapper.get('label').classes()).toContain('sr-only');
    expect(textareas[1].attributes('disabled')).toBeDefined();
    expect(textareas[2].attributes('readonly')).toBeDefined();
  });
});
