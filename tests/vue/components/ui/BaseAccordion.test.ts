import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseAccordion from '@/vue/components/ui/BaseAccordion.vue';
import { expectNoAxeViolations } from '@/test/axe';

const ITEMS = [
  { id: 'one', trigger: 'First question', content: 'First answer' },
  { id: 'two', trigger: 'Second question', content: 'Second answer' },
  { id: 'three', trigger: 'Disabled', content: 'Hidden', disabled: true },
];

describe('Vue BaseAccordion', () => {
  it('expands and collapses single collapsible items', async () => {
    const wrapper = mount(BaseAccordion, {
      props: { type: 'single', collapsible: true, items: ITEMS, headingLevel: 2 },
    });
    expect(wrapper.find('h2').exists()).toBe(true);
    const first = wrapper.findAll('button')[0];
    expect(first.attributes('aria-expanded')).toBe('false');
    expect(wrapper.findAll('button')[2].attributes('disabled')).toBeDefined();
    await first.trigger('click');
    expect(first.attributes('aria-expanded')).toBe('true');
    expect(wrapper.text()).toContain('First answer');
    expect(wrapper.find('[role="region"]').exists()).toBe(true);
    await first.trigger('click');
    expect(first.attributes('aria-expanded')).toBe('false');
    expect(wrapper.find('[role="region"]').exists()).toBe(false);
    await expectNoAxeViolations(wrapper.element);
  });

  it('supports multiple mode, defaultValue, and non-collapsible single mode', async () => {
    const wrapper = mount(BaseAccordion, {
      props: { type: 'multiple', items: ITEMS, defaultValue: ['two'] },
    });
    expect(wrapper.findAll('button')[1].attributes('aria-expanded')).toBe('true');
    await wrapper.findAll('button')[0].trigger('click');
    expect(wrapper.emitted('update:value')?.[0]).toEqual([['two', 'one']]);
    expect(wrapper.emitted('valueChange')).toHaveLength(1);
    await wrapper.findAll('button')[1].trigger('click');
    expect(wrapper.emitted('update:value')?.[1]).toEqual([['one']]);

    const single = mount(BaseAccordion, {
      props: { type: 'single', items: ITEMS, value: 'one', headingLevel: 4 },
    });
    expect(single.find('h4').exists()).toBe(true);
    await single.findAll('button')[0].trigger('click');
    expect(single.emitted('update:value')).toBeUndefined();
    expect(single.findAll('button')[0].attributes('aria-expanded')).toBe('true');

    const other = mount(BaseAccordion, {
      props: { type: 'single', collapsible: true, items: ITEMS, defaultValue: 'one' },
    });
    await other.findAll('button')[1].trigger('click');
    expect(other.emitted('update:value')?.[0]).toEqual(['two']);
    await other.findAll('button')[2].trigger('click');
    expect(other.emitted('update:value')).toHaveLength(1);
  });
});
