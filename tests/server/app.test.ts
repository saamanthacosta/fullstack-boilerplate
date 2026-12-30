// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../../server/app';
import { createInMemoryProjectRepository, type ProjectRepository } from '../../server/repository';

function setup() {
  const repository = createInMemoryProjectRepository();
  const app = createApp(repository);
  return { app, repository };
}

describe('API server', () => {
  it('answers health checks', async () => {
    const { app } = setup();
    const response = await app.request('/api/health');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
  });

  it('lists, creates, and deletes projects', async () => {
    const { app } = setup();

    const initial = await app.request('/api/projects');
    expect(await initial.json()).toEqual({ projects: [] });

    const created = await app.request('/api/projects', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: ' Aurora ', status: 'planning' }),
    });
    expect(created.status).toBe(201);
    const { project } = (await created.json()) as {
      project: { id: string; name: string; status: string };
    };
    expect(project).toMatchObject({ name: 'Aurora', status: 'planning' });

    const list = await app.request('/api/projects');
    expect(await list.json()).toMatchObject({ projects: [{ id: project.id, name: 'Aurora' }] });

    const removed = await app.request(`/api/projects/${project.id}`, { method: 'DELETE' });
    expect(removed.status).toBe(204);

    const missing = await app.request(`/api/projects/${project.id}`, { method: 'DELETE' });
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({
      error: { code: 'not_found', message: 'Project not found.' },
    });
  });

  it('defaults status and rejects invalid input or JSON', async () => {
    const { app } = setup();

    const created = await app.request('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name: 'Lumen' }),
    });
    expect(created.status).toBe(201);
    expect((await created.json()) as unknown).toMatchObject({ project: { status: 'active' } });

    const invalid = await app.request('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name: 'x' }),
    });
    expect(invalid.status).toBe(400);
    const invalidBody = (await invalid.json()) as {
      error: { code: string; issues: { path: unknown[]; message: string }[] };
    };
    expect(invalidBody.error.code).toBe('validation_error');
    expect(invalidBody.error.issues[0]).toMatchObject({ path: ['name'] });

    const malformed = await app.request('/api/projects', {
      method: 'POST',
      body: '{not json',
      headers: { 'content-type': 'application/json' },
    });
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({
      error: { code: 'invalid_json', message: 'Request body must be valid JSON.' },
    });
  });

  it('returns a 500 envelope when the repository throws', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const repository: ProjectRepository = {
      list: async () => {
        throw new Error('database unavailable');
      },
      create: async () => {
        throw new Error('unused');
      },
      remove: async () => {
        throw new Error('unused');
      },
    };
    const app = createApp(repository);

    const response = await app.request('/api/projects');
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: { code: 'internal_error', message: 'Internal server error' },
    });
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
