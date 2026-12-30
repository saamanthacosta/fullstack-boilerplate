import { createMemoryHistory } from 'vue-router';
import { describe, expect, it } from 'vitest';
import { createAppRouter, routes } from '@/vue/router';

describe('Vue router', () => {
  it('defines the home, projects, and catch-all routes', () => {
    expect(routes.map((route) => route.path)).toEqual(['/', '/projects', '/:pathMatch(.*)*']);
  });

  it('resolves known paths and falls back to not-found', async () => {
    const router = createAppRouter(createMemoryHistory());
    await router.push('/');
    expect(router.currentRoute.value.name).toBe('home');
    await router.push('/projects');
    expect(router.currentRoute.value.name).toBe('projects');
    await router.push('/nope/deep');
    expect(router.currentRoute.value.name).toBe('not-found');
  });
});
