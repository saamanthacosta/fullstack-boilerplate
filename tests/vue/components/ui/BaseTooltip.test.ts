import { h } from 'vue';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import BaseButton from '@/vue/components/ui/BaseButton.vue';
import BaseTooltip from '@/vue/components/ui/BaseTooltip.vue';
import { expectNoAxeViolations } from '@/test/axe';

function trigger() {
  return h(BaseButton, { icon: 'Copy', 'aria-label': 'Copy project link', variant: 'outline' });
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('Vue BaseTooltip', () => {
  it('shows and hides on hover, focus, and Escape', async () => {
    const wrapper = mount(BaseTooltip, {
      props: { content: 'Copy project link', delayDuration: 1, side: 'bottom', align: 'end' },
      slots: { default: trigger },
      attachTo: document.body,
    });
    const root = wrapper.get('span');
    await root.trigger('mouseenter');
    await root.trigger('mouseleave');
    await root.trigger('mouseenter');
    await root.trigger('keydown', { key: 'Escape' });
    await root.trigger('focusout');
    await root.trigger('keydown', { key: 'Escape' });
    await root.trigger('mouseenter');
    await wait(15);
    await nextTick();
    expect(wrapper.get('[role="tooltip"]').text()).toBe('Copy project link');
    expect(wrapper.get('[role="tooltip"]').attributes('data-side')).toBe('bottom');
    await expectNoAxeViolations(wrapper.element);

    await root.trigger('mouseleave');
    await wait(95);
    await nextTick();
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(false);

    await root.trigger('focusin');
    await wait(15);
    await nextTick();
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(true);
    await root.trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(false);

    await root.trigger('focusin');
    await wait(15);
    await nextTick();
    await root.trigger('focusout');
    await root.trigger('focusin');
    await wait(15);
    await nextTick();
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(true);
    wrapper.unmount();
  });

  it('uses default delay and side', async () => {
    const wrapper = mount(BaseTooltip, {
      props: { content: 'Help' },
      slots: { default: trigger },
    });
    await wrapper.trigger('mouseenter');
    await wait(270);
    await nextTick();
    expect(wrapper.get('[role="tooltip"]').attributes('data-side')).toBe('top');
  });
});
