import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseTab from '@/vue/components/ui/BaseTab.vue';
import { expectNoAxeViolations } from '@/test/axe';

const TABS = [
  { value: 'overview', label: 'Overview', icon: 'Layers' as const, content: 'Overview panel' },
  { value: 'settings', label: 'Settings', content: 'Settings panel' },
  { value: 'disabled', label: 'Disabled', disabled: true, content: 'Disabled panel' },
];

describe('Vue BaseTab', () => {
  it('selects tabs with clicks and keyboard navigation', async () => {
    const wrapper = mount(BaseTab, {
      props: { tabs: TABS },
      attrs: { 'aria-label': 'Project details' },
      attachTo: document.body,
    });
    expect(wrapper.get('[role="tablist"]').attributes('aria-label')).toBe('Project details');
    const tabs = wrapper.findAll('[role="tab"]');
    expect(tabs[0].attributes('aria-selected')).toBe('true');
    expect(tabs[2].attributes('disabled')).toBeDefined();
    expect(wrapper.text()).toContain('Overview panel');
    await expectNoAxeViolations(wrapper.element);

    await tabs[1].trigger('click');
    expect(wrapper.text()).toContain('Settings panel');
    expect(wrapper.emitted('update:value')?.[0]).toEqual(['settings']);
    expect(wrapper.emitted('valueChange')?.[0]).toEqual(['settings']);

    await tabs[0].trigger('keydown', { key: 'ArrowRight' });
    expect(document.activeElement?.textContent).toContain('Settings');
    await tabs[0].trigger('keydown', { key: 'End' });
    await tabs[0].trigger('keydown', { key: 'Home' });
    await tabs[0].trigger('keydown', { key: 'ArrowLeft' });
    await tabs[0].trigger('keydown', { key: 'x' });
    wrapper.unmount();
  });

  it('supports vertical orientation, manual activation, controlled value, and slots', async () => {
    const wrapper = mount(BaseTab, {
      props: {
        tabs: TABS,
        orientation: 'vertical',
        activationMode: 'manual',
        value: 'overview',
        defaultValue: 'settings',
      },
      attrs: { 'aria-labelledby': 'tabs-label' },
      slots: { panel: ({ tab }: { tab: { label: string } }) => `Slot ${tab.label}` },
    });
    expect(wrapper.get('[role="tablist"]').attributes('aria-labelledby')).toBe('tabs-label');
    expect(wrapper.get('[role="tablist"]').attributes('aria-orientation')).toBe('vertical');
    expect(wrapper.text()).toContain('Slot Overview');
    await wrapper.findAll('[role="tab"]')[0].trigger('keydown', { key: 'ArrowDown' });
    expect(wrapper.text()).toContain('Slot Overview');
    await wrapper.findAll('[role="tab"]')[0].trigger('keydown', { key: 'ArrowUp' });
    await wrapper.findAll('[role="tab"]')[0].trigger('keydown', { key: 'x' });
    await wrapper.get('[role="tab"]').trigger('click');
    expect(wrapper.emitted('update:value')?.[0]).toEqual(['overview']);
  });
});
