import { flushPromises, mount } from '@vue/test-utils';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import { http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { resetMockProjects } from '@/mocks/handlers';
import ProjectsView from '@/vue/views/ProjectsView.vue';
import { server } from '../../helpers/server';

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => resetMockProjects());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function mountView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return mount(ProjectsView, {
    global: { plugins: [[VueQueryPlugin, { queryClient }]] },
  });
}

async function settle(): Promise<void> {
  await flushPromises();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await flushPromises();
}

describe('Vue ProjectsView', () => {
  it('loads projects, creates a new one, and deletes one', async () => {
    const wrapper = mountView();
    expect(wrapper.text()).toContain('Loading projects');
    await settle();
    expect(wrapper.text()).toContain('Aurora');
    expect(wrapper.text()).toContain('planning');
    expect(wrapper.text()).toContain('archived');
    expect(wrapper.findAll('li')).toHaveLength(3);

    const input = wrapper.find('input');
    await input.setValue('  Nova  ');
    await wrapper.find('form').trigger('submit');
    await settle();
    expect(wrapper.text()).toContain('Created Nova.');
    expect(wrapper.text()).toContain('Nova');
    expect(wrapper.findAll('li')).toHaveLength(4);
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('');

    const deleteButton = wrapper
      .findAll('button')
      .find((button) => button.attributes('aria-label') === 'Delete Aurora');
    await deleteButton!.trigger('click');
    await settle();
    expect(wrapper.text()).toContain('Deleted Aurora.');
    expect(wrapper.findAll('li').some((item) => item.text().includes('Aurora'))).toBe(false);
    expect(wrapper.findAll('li')).toHaveLength(3);
  });

  it('ignores an empty submit and shows the empty state', async () => {
    server.use(http.get('*/api/projects', () => HttpResponse.json({ projects: [] })));
    const wrapper = mountView();
    await settle();
    expect(wrapper.text()).toContain('No projects yet. Create the first one.');
    await wrapper.find('form').trigger('submit');
    await settle();
    expect(wrapper.text()).not.toContain('Created');
  });

  it('shows a load error and retries on demand', async () => {
    let calls = 0;
    server.use(
      http.get('*/api/projects', () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json(
              { error: { code: 'internal_error', message: 'boom' } },
              { status: 500 },
            )
          : HttpResponse.json({ projects: [] });
      }),
    );
    const wrapper = mountView();
    await settle();
    expect(wrapper.text()).toContain('Could not load projects.');
    const retry = wrapper.findAll('button').find((button) => button.text() === 'Try again');
    await retry!.trigger('click');
    await settle();
    expect(wrapper.text()).toContain('No projects yet. Create the first one.');
  });

  it('surfaces create and delete failures', async () => {
    const wrapper = mountView();
    await settle();
    expect(wrapper.text()).toContain('Aurora');

    server.use(
      http.post('*/api/projects', () =>
        HttpResponse.json({ error: { code: 'internal_error', message: 'nope' } }, { status: 500 }),
      ),
    );
    await wrapper.find('input').setValue('Nova');
    await wrapper.find('form').trigger('submit');
    await settle();
    expect(wrapper.text()).toContain('Could not create the project.');

    server.use(
      http.delete('*/api/projects/:id', () =>
        HttpResponse.json({ error: { code: 'internal_error', message: 'nope' } }, { status: 500 }),
      ),
    );
    const deleteButton = wrapper
      .findAll('button')
      .find((button) => button.attributes('aria-label') === 'Delete Aurora');
    await deleteButton!.trigger('click');
    await settle();
    expect(wrapper.text()).toContain('Could not delete the project.');
  });
});
