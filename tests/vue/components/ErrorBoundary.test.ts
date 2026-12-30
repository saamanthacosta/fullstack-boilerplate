import { mount } from '@vue/test-utils';
import { defineComponent, nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import ErrorBoundary from '@/vue/components/ErrorBoundary.vue';

const ExplodingChild = defineComponent({
  setup() {
    return {
      fail: () => {
        throw new Error('boom');
      },
    };
  },
  template: '<button type="button" @click="fail">Explode</button>',
});

const PlainChild = defineComponent({
  template: '<p>Healthy content</p>',
});

const StringThrower = defineComponent({
  setup() {
    return {
      fail: () => {
        throw 'plain failure';
      },
    };
  },
  template: '<button type="button" @click="fail">Fail loudly</button>',
});

describe('Vue ErrorBoundary', () => {
  it('renders the slot when there is no error', () => {
    const wrapper = mount(ErrorBoundary, { slots: { default: PlainChild } });
    expect(wrapper.text()).toContain('Healthy content');
  });

  it('shows the fallback on a child error, emits it, and resets', async () => {
    const onError = vi.fn();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const wrapper = mount(ErrorBoundary, {
      props: { onError },
      slots: { default: ExplodingChild },
    });
    await wrapper.find('button').trigger('click');
    await nextTick();

    expect(wrapper.text()).toContain('Something went wrong');
    expect(onError).toHaveBeenCalledWith(expect.any(Error));
    expect(onError.mock.calls[0]?.[0]).toMatchObject({ message: 'boom' });

    const retry = wrapper.findAll('button').find((button) => button.text() === 'Try again');
    await retry!.trigger('click');
    await nextTick();
    expect(wrapper.text()).toContain('Explode');

    warn.mockRestore();
    error.mockRestore();
  });

  it('normalises non-Error throws into an Error instance', async () => {
    const onError = vi.fn();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const wrapper = mount(ErrorBoundary, {
      props: { onError },
      slots: { default: StringThrower },
    });
    await wrapper.find('button').trigger('click');
    await nextTick();

    expect(onError).toHaveBeenCalledWith(expect.any(Error));
    expect(onError.mock.calls[0]?.[0]).toMatchObject({ message: 'plain failure' });
    expect(wrapper.text()).toContain('Something went wrong');

    warn.mockRestore();
    error.mockRestore();
  });
});
