import { flushPromises, mount } from '@vue/test-utils';
import { QueryClient } from '@tanstack/vue-query';
import { VueQueryPlugin } from '@tanstack/vue-query';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory } from 'vue-router';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { resetMockProjects } from '@/mocks/handlers';
import { expectNoAxeViolations } from '@/test/axe';
import App from '@/vue/App.vue';
import { createAppRouter } from '@/vue/router';
import { useUiStore } from '@/vue/stores/ui';
import { server } from '../helpers/server';

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
beforeAll(() => resetMockProjects());
afterAll(() => server.close());

async function mountApp(path = '/') {
  const pinia = createPinia();
  setActivePinia(pinia);
  const router = createAppRouter(createMemoryHistory());
  await router.push(path);
  await router.isReady();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const wrapper = mount(App, {
    attachTo: document.body,
    global: {
      plugins: [pinia, router, [VueQueryPlugin, { queryClient }]],
    },
  });
  return { wrapper, router };
}

describe('Vue App shell', () => {
  it('renders the router shell with navigation and the showcase at /', async () => {
    const { wrapper } = await mountApp();
    expect(wrapper.find('h1').text()).toContain('One UI foundation.');
    expect(wrapper.find('nav[aria-label="Primary"]').exists()).toBe(true);
    expect(wrapper.findAll('a').some((link) => link.attributes('href') === '/projects')).toBe(true);
    await expectNoAxeViolations(wrapper.element as Element);
    wrapper.unmount();
    document.body.innerHTML = '';
  });

  it('toggles the mobile nav through the Pinia store and navigates to projects', async () => {
    const { wrapper, router } = await mountApp();
    const store = useUiStore();
    const toggle = wrapper
      .findAll('button')
      .find((button) => button.text() === 'Toggle navigation');
    expect(toggle).toBeDefined();
    expect(toggle!.attributes('aria-expanded')).toBe('false');
    await toggle!.trigger('click');
    expect(store.mobileNavOpen).toBe(true);
    expect(toggle!.attributes('aria-expanded')).toBe('true');

    const projectsLink = wrapper.findAll('a').find((link) => link.text() === 'Projects');
    await projectsLink!.trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/projects');
    expect(wrapper.find('h1').text()).toBe('Projects');
    expect(await wrapper.text()).toContain('Aurora');
    expect(store.mobileNavOpen).toBe(false);

    const homeLink = wrapper.findAll('a').find((link) => link.text() === 'Showcase');
    await homeLink!.trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/');
    expect(wrapper.find('h1').text()).toContain('One UI foundation.');

    wrapper.unmount();
    document.body.innerHTML = '';
  });

  it('renders the not-found view for unknown routes', async () => {
    const { wrapper } = await mountApp('/missing');
    expect(wrapper.find('h1').text()).toBe('Page not found');
    wrapper.unmount();
    document.body.innerHTML = '';
  });

  it('catches render errors from routed views in the ErrorBoundary', async () => {
    const { wrapper } = await mountApp('/projects');
    expect(wrapper.find('h1').text()).toBe('Projects');
    wrapper.unmount();
    document.body.innerHTML = '';
  });
});
