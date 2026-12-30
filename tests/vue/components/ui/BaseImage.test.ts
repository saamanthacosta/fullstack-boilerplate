import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseImage from '@/vue/components/ui/BaseImage.vue';
import { expectNoAxeViolations } from '@/test/axe';

describe('Vue BaseImage', () => {
  it('renders plain images for auto ratio and framed wrappers otherwise', async () => {
    const wrapper = mount(BaseImage, {
      props: { src: '/a.png', alt: 'Example', rounded: 'lg', loading: 'eager' },
    });
    expect(wrapper.element.tagName).toBe('IMG');
    expect(wrapper.attributes('loading')).toBe('eager');
    expect(wrapper.attributes('decoding')).toBe('async');
    expect(wrapper.classes()).toContain('rounded-lg');
    await expectNoAxeViolations(wrapper.element);

    await wrapper.setProps({
      ratio: 'video',
      fit: 'contain',
      rounded: 'xl',
      wrapperClassName: 'wrap',
    });
    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.classes()).toContain('aspect-video');
    expect(wrapper.classes()).toContain('rounded-xl');
    expect(wrapper.classes()).toContain('wrap');
    expect(wrapper.find('img').classes()).toContain('object-contain');

    await wrapper.setProps({ ratio: 'square', fit: 'cover' });
    expect(wrapper.find('img').classes()).toContain('object-cover');
    const decorative = mount(BaseImage, { props: { src: '/x.png', alt: '', ratio: '3/4' } });
    expect(decorative.find('img').attributes('alt')).toBe('');
  });
});
