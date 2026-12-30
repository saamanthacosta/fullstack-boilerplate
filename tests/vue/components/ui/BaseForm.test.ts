import { h, nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import BaseForm from '@/vue/components/ui/BaseForm.vue';
import BaseButton from '@/vue/components/ui/BaseButton.vue';
import BaseInput from '@/vue/components/ui/BaseInput.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseForm', () => {
  it('focuses the error summary after submit and links errors to fields', async () => {
    const wrapper = mount(BaseForm, {
      props: {
        errors: [{ fieldId: 'name', message: 'Enter your name.' }],
        errorSummaryTitle: 'Fix the following fields',
        submitLabel: 'Save',
        submitVariant: 'secondary',
      },
      slots: {
        default: () => h(BaseInput, { id: 'name', label: 'Name' }),
        actions: () => h(BaseButton, { type: 'button', variant: 'ghost' }, () => 'Cancel'),
      },
      attachTo: document.body,
    });
    expect(wrapper.text()).toContain('Fix the following fields');
    expect(wrapper.get('a').attributes('href')).toBe('#name');
    expect(wrapper.find('button[type="button"]').text()).toBe('Cancel');
    await wrapper.get('form').trigger('submit');
    await nextTick();
    expect(document.activeElement?.getAttribute('tabindex')).toBe('-1');
    expect(wrapper.emitted('submit')).toHaveLength(1);
    await expectNoAxeViolations(wrapper.element);
    wrapper.unmount();
  });

  it('blocks submit while loading or disabled', async () => {
    const wrapper = mount(BaseForm, {
      props: { errorSummaryTitle: 'Errors', submitLabel: 'Submit', loading: true },
    });
    expect(wrapper.get('form').attributes('aria-busy')).toBe('true');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.emitted('submit')).toBeUndefined();
    await wrapper.get('button[type="submit"]').trigger('click');
    expect(wrapper.emitted('submit')).toBeUndefined();

    await wrapper.setProps({ loading: false, disabled: true });
    expect(wrapper.get('form').attributes('aria-disabled')).toBe('true');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.emitted('submit')).toBeUndefined();
  });

  it('submits without errors and handles empty errors', async () => {
    const onSubmit = vi.fn();
    const wrapper = mount(BaseForm, {
      props: {
        errorSummaryTitle: 'Errors',
        submitLabel: 'Submit',
        onSubmit: onSubmit,
      },
    });
    await wrapper.get('form').trigger('submit');
    expect(wrapper.emitted('submit')).toHaveLength(1);
  });
});
