// @vitest-environment node
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { handlers, MOCK_PROJECTS, resetMockProjects } from '@/mocks/handlers';

const server = setupServer(...handlers);
const base = 'http://localhost';

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
beforeEach(() => resetMockProjects());
afterAll(() => server.close());

describe('MSW mock handlers', () => {
  it('lists, creates, validates, and deletes projects in memory', async () => {
    const initial = await fetch(`${base}/api/projects`).then((response) => response.json());
    expect((initial as { projects: unknown[] }).projects).toHaveLength(MOCK_PROJECTS.length);

    const created = await fetch(`${base}/api/projects`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: '  Nova  ' }),
    });
    expect(created.status).toBe(201);
    const { project } = (await created.json()) as {
      project: { id: string; name: string; status: string };
    };
    expect(project).toMatchObject({ id: 'mock-created-1', name: 'Nova', status: 'active' });

    const invalid = await fetch(`${base}/api/projects`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'x' }),
    });
    expect(invalid.status).toBe(400);
    const error = (await invalid.json()) as { error: { code: string; issues: unknown[] } };
    expect(error.error.code).toBe('validation_error');
    expect(error.error.issues).toHaveLength(1);

    const badJson = await fetch(`${base}/api/projects`, { method: 'POST', body: '{oops' });
    expect(badJson.status).toBe(400);

    const deleted = await fetch(`${base}/api/projects/${project.id}`, { method: 'DELETE' });
    expect(deleted.status).toBe(204);

    const missing = await fetch(`${base}/api/projects/${project.id}`, { method: 'DELETE' });
    expect(missing.status).toBe(404);
  });

  it('restores the seed data on reset', async () => {
    await fetch(`${base}/api/projects/mock-aurora`, { method: 'DELETE' });
    const afterDelete = await fetch(`${base}/api/projects`).then((response) => response.json());
    expect((afterDelete as { projects: unknown[] }).projects).toHaveLength(2);

    resetMockProjects();
    const restored = await fetch(`${base}/api/projects`).then((response) => response.json());
    expect((restored as { projects: unknown[] }).projects).toHaveLength(3);
  });
});
