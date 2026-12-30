import { describe, expect, it } from 'vitest';
import {
  apiErrorSchema,
  createProjectSchema,
  PROJECT_STATUSES,
  projectListSchema,
  projectResponseSchema,
  projectSchema,
  projectStatusSchema,
} from '@/lib/api/contracts';

const validProject = {
  id: 'p1',
  name: 'Aurora',
  status: 'active',
  createdAt: '2026-12-29T10:00:00.000Z',
};

describe('API contracts', () => {
  it('exposes the supported project statuses', () => {
    expect(PROJECT_STATUSES).toEqual(['active', 'planning', 'archived']);
    expect(projectStatusSchema.parse('planning')).toBe('planning');
    expect(() => projectStatusSchema.parse('unknown')).toThrow();
  });

  it('parses projects and lists', () => {
    expect(projectSchema.parse(validProject)).toEqual(validProject);
    expect(projectListSchema.parse({ projects: [validProject] }).projects).toHaveLength(1);
    expect(projectResponseSchema.parse({ project: validProject }).project.id).toBe('p1');
  });

  it('rejects malformed projects', () => {
    expect(() => projectSchema.parse({ ...validProject, id: '' })).toThrow();
    expect(() => projectSchema.parse({ ...validProject, createdAt: 'yesterday' })).toThrow();
    expect(() => projectSchema.parse({ ...validProject, status: 'paused' })).toThrow();
  });

  it('trims, validates, and defaults project input', () => {
    expect(createProjectSchema.parse({ name: '  Aurora  ' })).toEqual({
      name: 'Aurora',
      status: 'active',
    });
    expect(createProjectSchema.parse({ name: 'Lumen', status: 'archived' }).status).toBe(
      'archived',
    );
    expect(() => createProjectSchema.parse({ name: ' a ' })).toThrow('at least 2 characters');
    expect(() => createProjectSchema.parse({ name: 'x'.repeat(81) })).toThrow();
    expect(() => createProjectSchema.parse({})).toThrow();
  });

  it('parses structured API errors', () => {
    const body = {
      error: {
        code: 'validation_error',
        message: 'Invalid input',
        issues: [{ path: ['name'], message: 'Too short' }],
      },
    };
    expect(apiErrorSchema.parse(body).error.issues?.[0]?.path).toEqual(['name']);
    expect(
      apiErrorSchema.parse({ error: { code: 'not_found', message: 'Missing' } }).error.code,
    ).toBe('not_found');
  });
});
