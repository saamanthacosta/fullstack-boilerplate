import { http, HttpResponse } from 'msw';
import { createProjectSchema, type Project } from '@/lib/api/contracts';

export const MOCK_PROJECTS: readonly Project[] = [
  {
    id: 'mock-aurora',
    name: 'Aurora',
    status: 'active',
    createdAt: '2026-12-28T10:00:00.000Z',
  },
  {
    id: 'mock-lumen',
    name: 'Lumen',
    status: 'planning',
    createdAt: '2026-12-21T10:00:00.000Z',
  },
  {
    id: 'mock-meridian',
    name: 'Meridian',
    status: 'archived',
    createdAt: '2026-12-15T10:00:00.000Z',
  },
];

let projects: Project[] = MOCK_PROJECTS.map((project) => ({ ...project }));
let nextId = 1;

/** Restore the mock store between tests. */
export function resetMockProjects(): void {
  projects = MOCK_PROJECTS.map((project) => ({ ...project }));
  nextId = 1;
}

/** MSW handlers mirroring the Node API for dev mode and tests. */
export const handlers = [
  http.get('*/api/projects', () => HttpResponse.json({ projects })),

  http.post('*/api/projects', async ({ request }) => {
    const body = await request.json().catch(() => null);
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          error: {
            code: 'validation_error',
            message: 'Invalid project input.',
            issues: parsed.error.issues.map((issue) => ({
              path: issue.path,
              message: issue.message,
            })),
          },
        },
        { status: 400 },
      );
    }
    const project: Project = {
      id: `mock-created-${nextId++}`,
      name: parsed.data.name,
      status: parsed.data.status,
      createdAt: new Date().toISOString(),
    };
    projects = [project, ...projects];
    return HttpResponse.json({ project }, { status: 201 });
  }),

  http.delete('*/api/projects/:id', ({ params }) => {
    const id = String(params.id);
    const remaining = projects.filter((project) => project.id !== id);
    if (remaining.length === projects.length) {
      return HttpResponse.json(
        { error: { code: 'not_found', message: 'Project not found.' } },
        { status: 404 },
      );
    }
    projects = remaining;
    return new HttpResponse(null, { status: 204 });
  }),
];
