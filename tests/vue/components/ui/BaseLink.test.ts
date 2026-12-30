import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import BaseLink from '@/vue/components/ui/BaseLink.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseLink', () => {
  it('renders variants with icons and safe new-tab behavior', async () => {
    const wrapper = mount(BaseLink, {
      props: {
        href: '#details',
        variant: 'standalone',
        leadingIcon: 'Layers',
        trailingIcon: 'ArrowRight',
      },
      slots: { default: () => 'Read details' },
    });
    expect(wrapper.attributes('href')).toBe('#details');
    expect(wrapper.findAll('svg')).toHaveLength(2);
    expect(wrapper.attributes('target')).toBeUndefined();
    expect(wrapper.classes()).toContain('min-h-6');
    await expectNoAxeViolations(wrapper.element);

    for (const variant of ['inline', 'block', 'nav'] as const) {
      await wrapper.setProps({ variant });
      expect(wrapper.attributes('class')).toBeTruthy();
    }

    await wrapper.setProps({
      href: 'https://example.com',
      newTab: true,
      newTabLabel: '(opens in a new tab)',
      leadingIcon: undefined,
      trailingIcon: undefined,
    });
    expect(wrapper.attributes('target')).toBe('_blank');
    expect(wrapper.attributes('rel')).toBe('noopener noreferrer');
    expect(wrapper.find('.sr-only').text()).toContain('(opens in a new tab)');
    expect(wrapper.findAll('svg')).toHaveLength(1);

    await wrapper.setProps({ showNewTabIcon: false });
    expect(wrapper.findAll('svg')).toHaveLength(0);
  });

  it('throws when newTabLabel is missing or blank', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() =>
      mount(BaseLink, {
        props: { href: 'https://example.com', newTab: true, newTabLabel: ' ' },
        slots: { default: () => 'Bad' },
      }),
    ).toThrow('BaseLink newTab mode requires a non-empty newTabLabel.');
    consoleError.mockRestore();
  });
});
