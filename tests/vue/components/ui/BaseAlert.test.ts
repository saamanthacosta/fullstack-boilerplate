import { h } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseAlert from '@/vue/components/ui/BaseAlert.vue';
import BaseButton from '@/vue/components/ui/BaseButton.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseAlert', () => {
  it('renders tones, roles, titles, and actions', async () => {
    const wrapper = mount(BaseAlert, {
      props: { tone: 'info', title: 'Heads up' },
      slots: { default: () => 'Info body', action: () => h(BaseButton, null, () => 'Retry') },
    });
    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.text()).toContain('Heads up');
    expect(wrapper.find('button').text()).toBe('Retry');
    await expectNoAxeViolations(wrapper.element);

    await wrapper.setProps({ tone: 'warning', title: undefined, role: 'note' });
    expect(wrapper.attributes('role')).toBe('note');
    expect(wrapper.text()).not.toContain('Heads up');

    await wrapper.setProps({ tone: 'success', role: undefined });
    expect(wrapper.attributes('role')).toBe('status');
    await wrapper.setProps({ tone: 'danger' });
    expect(wrapper.attributes('role')).toBe('alert');
  });
});
