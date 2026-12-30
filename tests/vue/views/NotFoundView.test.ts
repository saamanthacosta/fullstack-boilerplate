import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { describe, expect, it } from 'vitest';
import NotFoundView from '@/vue/views/NotFoundView.vue';

const HomeStub = defineComponent({ template: '<p>Home</p>' });

describe('Vue NotFoundView', () => {
  it('explains the missing route and navigates home', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: HomeStub },
        { path: '/:pathMatch(.*)*', component: NotFoundView },
      ],
    });
    await router.push('/missing');
    await router.isReady();
    const wrapper = mount({ template: '<RouterView />' }, { global: { plugins: [router] } });

    expect(wrapper.find('h1').text()).toBe('Page not found');
    const link = wrapper.find('a');
    expect(link.attributes('href')).toBe('/');
    await link.trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/');
    expect(wrapper.text()).toBe('Home');
  });
});
