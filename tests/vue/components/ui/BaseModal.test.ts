import { defineComponent, h, nextTick, ref } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseModal from '@/vue/components/ui/BaseModal.vue';
import { expectNoAxeViolations } from '@/test/axe';

function dialog(): HTMLElement | null {
  return document.querySelector('[role="dialog"]');
}

describe('Vue BaseModal', () => {
  it('renders nothing while closed and an accessible animated dialog when open', async () => {
    const wrapper = mount(BaseModal, {
      props: {
        open: false,
        title: 'Create project',
        closeLabel: 'Close dialog',
      },
      slots: { default: () => h('p', null, 'Modal body') },
    });
    expect(dialog()).toBeNull();

    await wrapper.setProps({
      open: true,
      description: 'Fill in the details.',
      size: 'lg',
    });
    await nextTick();
    const content = dialog()!;
    expect(content.getAttribute('aria-modal')).toBe('true');
    expect(content.getAttribute('data-state')).toBe('open');
    expect(content.className).toContain('modal-content');
    expect(content.className).toContain('lg:max-w-3xl');
    expect(content.textContent).toContain('Create project');
    expect(content.textContent).toContain('Fill in the details.');
    expect(content.textContent).toContain('Modal body');
    expect(document.querySelector('.modal-overlay')?.getAttribute('data-state')).toBe('open');
    await expectNoAxeViolations(document.body);

    const close = content.querySelector('button')!;
    close.click();
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false]);
    wrapper.unmount();
    expect(dialog()).toBeNull();
  });

  it('closes on Escape and overlay click, but blocks close while loading', async () => {
    const wrapper = mount(BaseModal, {
      props: {
        open: true,
        title: 'Dialog',
        closeLabel: 'Close',
        loading: true,
        loadingLabel: 'Saving changes',
      },
      attachTo: document.body,
    });
    await nextTick();
    const content = dialog()!;
    expect(content.getAttribute('aria-busy')).toBe('true');
    expect(content.textContent).toContain('Saving changes');
    content.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    (document.querySelector('.modal-overlay') as HTMLElement).click();
    expect(wrapper.emitted('update:open')).toBeUndefined();

    await wrapper.setProps({ loading: false, loadingLabel: undefined });
    content.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false]);
    (document.querySelector('.modal-overlay') as HTMLElement).click();
    expect(wrapper.emitted('update:open')).toHaveLength(2);
  });

  it('traps focus in both directions and restores focus to the opener', async () => {
    const Host = defineComponent({
      setup() {
        const open = ref(false);
        return () =>
          h('div', [
            h(
              'button',
              { type: 'button', id: 'opener', onClick: () => (open.value = true) },
              'Open',
            ),
            h(
              BaseModal,
              {
                open: open.value,
                title: 'Dialog',
                closeLabel: 'Close dialog',
                'onUpdate:open': (next: boolean) => (open.value = next),
              },
              {
                default: () => h('button', { type: 'button', id: 'last' }, 'Last'),
              },
            ),
          ]);
      },
    });
    const wrapper = mount(Host, { attachTo: document.body });
    const opener = document.getElementById('opener')!;
    opener.focus();
    opener.click();
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(dialog());
    expect(document.body.style.overflow).toBe('hidden');

    const closeButton = dialog()!.querySelector('button') as HTMLElement;
    const last = document.getElementById('last') as HTMLElement;
    closeButton.focus();
    closeButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    closeButton.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }),
    );
    last.focus();
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(closeButton);

    last.focus();
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await nextTick();
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe('');
    wrapper.unmount();
  });

  it('restores document state when unmounted while open', async () => {
    const wrapper = mount(BaseModal, {
      props: { open: true, title: 'Dialog', closeLabel: 'Close' },
      attachTo: document.body,
    });
    await nextTick();
    expect(dialog()).not.toBeNull();
    wrapper.unmount();
    expect(document.body.style.overflow).toBe('');
    expect(dialog()).toBeNull();
  });
});
