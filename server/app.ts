import { Hono } from 'hono';
import { createProjectSchema } from '../src/lib/api/contracts.ts';
import type { ProjectRepository } from './repository.ts';

function errorBody(
  code: string,
  message: string,
  issues?: { path: PropertyKey[]; message: string }[],
) {
  return {
    error: {
      code,
      message,
      ...(issues
        ? { issues: issues.map((issue) => ({ path: issue.path, message: issue.message })) }
        : {}),
    },
  };
}

export function createApp(repository: ProjectRepository): Hono {
  const app = new Hono();

  app.onError((error, context) => {
    console.error(error);
    return context.json(errorBody('internal_error', 'Internal server error'), 500);
  });

  app.get('/api/health', (context) => context.json({ status: 'ok' }));

  app.get('/api/projects', async (context) => {
    const projects = await repository.list();
    return context.json({ projects });
  });

  app.post('/api/projects', async (context) => {
    let body: unknown;
    try {
      body = await context.req.json();
    } catch {
      return context.json(errorBody('invalid_json', 'Request body must be valid JSON.'), 400);
    }
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return context.json(
        errorBody('validation_error', 'Invalid project input.', parsed.error.issues),
        400,
      );
    }
    const project = await repository.create(parsed.data);
    return context.json({ project }, 201);
  });

  app.delete('/api/projects/:id', async (context) => {
    const removed = await repository.remove(context.req.param('id'));
    if (!removed) return context.json(errorBody('not_found', 'Project not found.'), 404);
    return context.body(null, 204);
  });

  return app;
}
