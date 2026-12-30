import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import BaseDropdown from '@/vue/components/ui/BaseDropdown.vue';
import { expectNoAxeViolations } from '@/test/axe';

function makeEntries(onSelect: (id: string) => void) {
  return [
    {
      kind: 'group' as const,
      id: 'project',
      label: 'Project',
      items: [
        {
          id: 'open',
          label: 'Open project',
          icon: 'ExternalLink' as const,
          onSelect: () => onSelect('open'),
        },
        {
          id: 'pin',
          label: 'Pin to sidebar',
          icon: 'Layers' as const,
          selected: true,
          onSelect: () => onSelect('pin'),
        },
        { id: 'disabled', label: 'Archived', disabled: true, onSelect: () => onSelect('disabled') },
      ],
    },
    { kind: 'separator' as const, id: 'separator' },
    {
      id: 'delete',
      label: 'Delete project',
      icon: 'Trash2' as const,
      destructive: true,
      onSelect: () => onSelect('delete'),
    },
    {
      id: 'selected',
      label: 'Selected standalone',
      selected: true,
      onSelect: () => onSelect('selected'),
    },
  ];
}

describe('Vue BaseDropdown', () => {
  it('opens, renders groups/items, activates items, and closes', async () => {
    const onSelect = vi.fn();
    const wrapper = mount(BaseDropdown, {
      props: {
        entries: makeEntries(onSelect),
        triggerLabel: 'Project actions',
        triggerIcon: 'SlidersHorizontal',
        triggerVariant: 'outline',
        align: 'end',
      },
      attachTo: document.body,
    });
    const trigger = wrapper.get('button[aria-label="Project actions"]');
    expect(trigger.attributes('aria-haspopup')).toBe('menu');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    await trigger.trigger('click');
    expect(wrapper.find('[role="menu"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Project');
    expect(wrapper.find('[role="menuitemcheckbox"]').attributes('aria-checked')).toBe('true');
    expect(wrapper.findAll('[role="menuitemcheckbox"]')).toHaveLength(2);
    await expectNoAxeViolations(document.body);

    await wrapper.find('[role="menuitem"]').trigger('click');
    expect(onSelect).toHaveBeenCalledWith('open');
    expect(wrapper.find('[role="menu"]').exists()).toBe(false);

    await trigger.trigger('click');
    await wrapper.find('[role="menuitemcheckbox"]').trigger('click');
    expect(onSelect).toHaveBeenCalledWith('pin');
    wrapper.unmount();
  });

  it('ignores disabled items and closes on Escape, Tab, and outside pointerdown', async () => {
    const onSelect = vi.fn();
    const wrapper = mount(BaseDropdown, {
      props: {
        entries: makeEntries(onSelect),
        triggerLabel: 'Project actions',
        triggerContent: 'More',
        defaultOpen: true,
      },
      attachTo: document.body,
    });
    const trigger = wrapper.get('button[aria-label="Project actions"]');
    await wrapper.find('[aria-disabled="true"]').trigger('click');
    expect(onSelect).not.toHaveBeenCalled();

    await wrapper.find('[role="menu"]').trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('[role="menu"]').exists()).toBe(false);
    expect(document.activeElement).toBe(trigger.element);

    await trigger.trigger('click');
    await wrapper.find('[role="menu"]').trigger('keydown', { key: 'Tab' });
    expect(wrapper.find('[role="menu"]').exists()).toBe(false);

    await trigger.trigger('click');
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await nextTick();
    expect(wrapper.find('[role="menu"]').exists()).toBe(false);
    wrapper.unmount();
  });

  it('supports controlled open state and trigger slot', async () => {
    const wrapper = mount(BaseDropdown, {
      props: {
        entries: makeEntries(vi.fn()),
        triggerLabel: 'Controlled',
        open: false,
      },
      slots: { trigger: () => 'Custom trigger' },
    });
    expect(wrapper.find('[role="menu"]').exists()).toBe(false);
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('update:open')?.[0]).toEqual([true]);
    expect(wrapper.emitted('openChange')?.[0]).toEqual([true]);
    await wrapper.setProps({ open: true });
    expect(wrapper.find('[role="menu"]').exists()).toBe(true);
  });
});
