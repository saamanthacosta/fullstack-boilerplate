import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import BaseLoader from '@/vue/components/ui/BaseLoader.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseLoader', () => {
  it('announces labels and supports decorative, size, mode, and visibility options', async () => {
    const wrapper = mount(BaseLoader, {
      props: { label: 'Loading projects', labelVisible: true, size: 'large', mode: 'block' },
    });
    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.text()).toContain('Loading projects');
    expect(wrapper.classes()).toContain('flex');
    expect(wrapper.find('.animate-spin').exists()).toBe(true);
    await expectNoAxeViolations(wrapper.element);

    await wrapper.setProps({ labelVisible: false, size: 'small', mode: 'inline' });
    expect(wrapper.find('.sr-only').text()).toBe('Loading projects');
    expect(wrapper.find('.size-3').exists()).toBe(true);
    await wrapper.setProps({ size: 'medium', label: 'Medium' });
    expect(wrapper.find('.size-4').exists()).toBe(true);

    await wrapper.setProps({ decorative: true, label: undefined });
    expect(wrapper.attributes('role')).toBeUndefined();
    expect(wrapper.attributes('aria-hidden')).toBe('true');
  });

  it('throws when status mode has no label', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => mount(BaseLoader, { props: { label: '  ' } })).toThrow(
      'BaseLoader status mode requires a non-empty label.',
    );
    expect(() => mount(BaseLoader, { props: {} as never })).toThrow(
      'BaseLoader status mode requires a non-empty label.',
    );
    consoleError.mockRestore();
  });
});
