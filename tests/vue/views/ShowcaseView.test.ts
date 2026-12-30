import { mount } from '@vue/test-utils';
import { defineComponent, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import ThemeProvider from '@/vue/providers/ThemeProvider.vue';
import ShowcaseView from '@/vue/views/ShowcaseView.vue';
import { expectNoAxeViolations } from '@/test/axe';

const App = defineComponent({
  components: { ThemeProvider, ShowcaseView },
  template: '<ThemeProvider><ShowcaseView /></ThemeProvider>',
});

function dialog(): HTMLElement | null {
  return document.querySelector('[role="dialog"]');
}

describe('Vue ShowcaseView', () => {
  it('renders the full Vue showcase with accessible landmarks', async () => {
    const wrapper = mount(App, { attachTo: document.body });
    expect(wrapper.findAll('h1')).toHaveLength(1);
    expect(wrapper.get('h1').text()).toContain('One UI foundation.');
    expect(wrapper.text()).toContain('Controls with complete states');
    expect(wrapper.text()).toContain('Menus, tabs, accordions, and animated modals');
    expect(wrapper.text()).toContain('Accessible data table');
    expect(wrapper.text()).toContain('Color modes and 24 themes');
    expect(wrapper.find('button[aria-label^="Color palette:"]').exists()).toBe(true);
    await expectNoAxeViolations(document.body);
    wrapper.unmount();
  });

  it('opens and closes the animated modal and submits its form', async () => {
    const wrapper = mount(App, { attachTo: document.body });
    const openButton = wrapper
      .findAll('button')
      .find((button) => button.text().includes('Open responsive modal'));
    await openButton!.trigger('click');
    await nextTick();
    await nextTick();
    const modal = dialog();
    expect(modal).not.toBeNull();
    expect(modal?.className).toContain('modal-content');
    expect(modal?.getAttribute('data-state')).toBe('open');
    expect(modal?.textContent).toContain('Create a new project');

    const cancel = Array.from(modal!.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Cancel',
    ) as HTMLButtonElement;
    cancel.click();
    await nextTick();
    expect(dialog()).toBeNull();

    await openButton!.trigger('click');
    await nextTick();
    await nextTick();
    const submitForm = dialog()!.querySelector('form') as HTMLFormElement;
    submitForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await nextTick();
    expect(dialog()).toBeNull();
    expect(wrapper.text()).toContain('Form submitted');
    wrapper.unmount();
  });

  it('handles loading, dropdown actions, tabs, accordion, and table sorting', async () => {
    const wrapper = mount(App, { attachTo: document.body });
    const showLoading = wrapper.findAll('button').find((b) => b.text() === 'Show loading');
    await showLoading!.trigger('click');
    expect(
      wrapper.findAll('[role="status"]').some((node) => node.text().includes('Loading projects')),
    ).toBe(true);
    await wrapper
      .findAll('button')
      .find((b) => b.text() === 'Clear loading')!
      .trigger('click');

    const dropdownTrigger = wrapper.get('button[aria-label="Project actions"]');
    await dropdownTrigger.trigger('click');
    await wrapper
      .findAll('[role="menuitem"]')
      .find((item) => item.text().includes('Open project'))!
      .trigger('click');
    expect(wrapper.text()).toContain('Opened project');
    await dropdownTrigger.trigger('click');
    await wrapper
      .findAll('[role="menuitem"]')
      .find((item) => item.text().includes('Duplicate'))!
      .trigger('click');
    expect(wrapper.text()).toContain('Duplicated project');
    await dropdownTrigger.trigger('click');
    await wrapper.findAll('[role="menuitemcheckbox"]')[0].trigger('click');
    expect(wrapper.text()).toContain('Unpinned project');
    await dropdownTrigger.trigger('click');
    await wrapper.findAll('[role="menuitemcheckbox"]')[0].trigger('click');
    expect(wrapper.text()).toContain('Pinned project');
    await dropdownTrigger.trigger('click');
    await wrapper
      .findAll('[role="menuitem"]')
      .find((item) => item.text().includes('Archived'))!
      .trigger('click');
    await wrapper
      .findAll('[role="menuitem"]')
      .find((item) => item.text().includes('Delete'))!
      .trigger('click');
    expect(wrapper.text()).toContain('Delete requested');

    await wrapper.findAll('[role="tab"]')[1].trigger('click');
    expect(wrapper.text()).toContain('Accessible by default');
    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('How do breakpoints'))!
      .trigger('click');
    expect(wrapper.text()).toContain('Shared CSS and TypeScript tokens.');

    const sortButtons = wrapper.findAll('th button');
    await sortButtons[0].trigger('click');
    await sortButtons[0].trigger('click');
    await sortButtons[1].trigger('click');
    await sortButtons[1].trigger('click');
    await wrapper.findAll('[role="switch"]')[1].trigger('click');
    expect(
      wrapper.findAll('[role="status"]').some((node) => node.text().includes('Loading projects')),
    ).toBe(true);
    wrapper.unmount();
  });
});
