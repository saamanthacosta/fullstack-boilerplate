import { h } from 'vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseCard from '@/vue/components/ui/BaseCard.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseCard', () => {
  it('renders semantic header/body/footer slots for article roots', async () => {
    const wrapper = mount(BaseCard, {
      props: { as: 'article' },
      slots: {
        header: () => h('h2', null, 'Card title'),
        default: () => h('p', null, 'Card body'),
        footer: () => h('button', { type: 'button' }, 'Action'),
      },
    });
    expect(wrapper.element.tagName).toBe('ARTICLE');
    expect(wrapper.find('header').exists()).toBe(true);
    expect(wrapper.find('footer').exists()).toBe(true);
    expect(wrapper.find('h2').text()).toBe('Card title');
    await expectNoAxeViolations(wrapper.element);

    await wrapper.setProps({ as: 'section' });
    expect(wrapper.element.tagName).toBe('SECTION');
    const plain = mount(BaseCard, { props: { as: 'div' }, slots: { default: () => 'Body' } });
    expect(plain.find('header').exists()).toBe(false);
    expect(plain.find('footer').exists()).toBe(false);
  });
});
