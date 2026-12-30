import { defineComponent, h, nextTick, ref } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseCheckbox from '@/vue/components/ui/BaseCheckbox.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseCheckbox', () => {
  it('toggles, describes, errors, and emits model updates', async () => {
    const wrapper = mount(BaseCheckbox, {
      props: {
        label: 'Remember this device',
        description: 'For 30 days.',
        error: 'Required.',
        id: 'remember',
        containerClassName: 'container',
      },
      attrs: { 'aria-describedby': 'external' },
    });
    const input = wrapper.get('input[type="checkbox"]');
    expect(input.attributes('id')).toBe('remember');
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toContain('external');
    expect(input.attributes('aria-describedby')).toContain('remember-description');
    await input.setValue(true);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true]);
    await expectNoAxeViolations(wrapper.element);
  });

  it('supports indeterminate, hidden labels, and disabled states', async () => {
    const Host = defineComponent({
      setup() {
        const value = ref(false);
        return () =>
          h(BaseCheckbox, {
            label: 'Select all',
            hideLabel: true,
            indeterminate: true,
            disabled: true,
            modelValue: value.value,
            'onUpdate:modelValue': (next: boolean) => (value.value = next),
          });
      },
    });
    const wrapper = mount(Host);
    const input = wrapper.get('input');
    await nextTick();
    expect((input.element as HTMLInputElement).indeterminate).toBe(true);
    expect(input.attributes('disabled')).toBeDefined();
    expect(wrapper.get('label').classes()).toContain('sr-only');
    expect(wrapper.get('label').classes()).toContain('sr-only');
  });
});
