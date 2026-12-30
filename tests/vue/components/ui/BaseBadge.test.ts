import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseBadge from '@/vue/components/ui/BaseBadge.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseBadge', () => {
  it('renders tones, sizes, and an optional decorative dot', async () => {
    const wrapper = mount(BaseBadge, {
      props: { tone: 'success', size: 'md', dot: true },
      slots: { default: () => 'Ready' },
    });
    expect(wrapper.text()).toBe('Ready');
    expect(wrapper.classes()).toContain('bg-success-surface');
    expect(wrapper.classes()).toContain('min-h-6');
    expect(wrapper.find('[aria-hidden="true"]').exists()).toBe(true);
    await expectNoAxeViolations(wrapper.element);

    await wrapper.setProps({ tone: 'danger', size: 'sm', dot: false });
    expect(wrapper.classes()).toContain('bg-destructive-surface');
    expect(wrapper.find('[aria-hidden="true"]').exists()).toBe(false);
  });
});
