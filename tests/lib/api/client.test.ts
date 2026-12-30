import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, projectsApi } from '@/lib/api/client';

const project = {
  id: 'p1',
  name: 'Aurora',
  status: 'active',
  createdAt: '2026-12-29T10:00:00.000Z',
};

function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
    ...init,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('projectsApi', () => {
  it('lists projects and parses the response schema', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ projects: [project] }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(projectsApi.list()).resolves.toEqual({ projects: [project] });
    expect(fetchMock).toHaveBeenCalledWith('/api/projects', {
      headers: { 'content-type': 'application/json' },
    });
  });

  it('creates a project and returns the parsed entity', async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      expect(init?.method).toBe('POST');
      expect(init?.body).toBe(JSON.stringify({ name: 'Aurora', status: 'active' }));
      expect(init?.headers).toEqual({ 'content-type': 'application/json' });
      return jsonResponse({ project }, { status: 201 });
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(projectsApi.create({ name: 'Aurora', status: 'active' })).resolves.toEqual(
      project,
    );
  });

  it('rejects malformed success bodies', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ projects: [{ id: '' }] }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(projectsApi.list()).rejects.toThrow();
  });

  it('deletes projects and throws a parsed ApiError for failures', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(
        jsonResponse(
          { error: { code: 'not_found', message: 'Project not found.' } },
          { status: 404 },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    await expect(projectsApi.remove('p1')).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenNthCalledWith(1, '/api/projects/p1', { method: 'DELETE' });

    const error = await projectsApi.remove('p/1').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, code: 'not_found', message: 'Project not found.' });
    expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/projects/p%2F1', { method: 'DELETE' });
  });

  it('falls back to a generic error for non-JSON and unknown error bodies', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('gateway down', { status: 502 }))
      .mockResolvedValueOnce(jsonResponse({ unexpected: true }, { status: 500 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(projectsApi.list()).rejects.toMatchObject({
      status: 502,
      code: 'api_error',
      message: 'Request failed with status 502',
    });
    await expect(projectsApi.list()).rejects.toMatchObject({
      status: 500,
      message: 'Request failed with status 500',
    });
  });

  it('keeps an ApiError name for logging', () => {
    const error = new ApiError(400, 'Bad request');
    expect(error.name).toBe('ApiError');
    expect(error.code).toBe('api_error');
  });
});
