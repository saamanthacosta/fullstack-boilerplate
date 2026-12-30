import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseTypography from '@/vue/components/ui/BaseTypography.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseTypography', () => {
  it('maps heading variants to semantic levels and supports text variants', async () => {
    const wrapper = mount(BaseTypography, {
      props: { variant: 'display', level: 1 },
      slots: { default: () => 'Page title' },
    });
    expect(wrapper.element.tagName).toBe('H1');
    expect(wrapper.classes()).toContain('font-display');
    await expectNoAxeViolations(wrapper.element);

    for (const [variant, tag, level] of [
      ['title', 'H2', 2],
      ['heading', 'H3', 3],
      ['lead', 'P', 2],
      ['body', 'P', 2],
      ['caption', 'P', 2],
      ['eyebrow', 'P', 2],
    ] as const) {
      await wrapper.setProps({ variant, level });
      expect(wrapper.element.tagName).toBe(tag);
    }

    await wrapper.setProps({ variant: 'body', as: 'span' });
    expect(wrapper.element.tagName).toBe('SPAN');

    const label = mount(BaseTypography, {
      props: { variant: 'label', htmlFor: 'field' },
      slots: { default: () => 'Field label' },
    });
    expect(label.element.tagName).toBe('LABEL');
    expect(label.attributes('for')).toBe('field');
  });
});
