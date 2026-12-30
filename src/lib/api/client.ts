import { env } from '@/lib/env';
import type { z } from 'zod';
import {
  apiErrorSchema,
  projectListSchema,
  projectResponseSchema,
  type CreateProjectPayload,
  type ProjectList,
  type ProjectResponse,
} from './contracts';

/** Error thrown for non-2xx API responses with the server's envelope. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code: string = 'api_error',
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function parseError(response: Response): Promise<ApiError> {
  try {
    const parsed = apiErrorSchema.safeParse(await response.json());
    if (parsed.success) {
      return new ApiError(response.status, parsed.data.error.message, parsed.data.error.code);
    }
  } catch {
    // Non-JSON error body — fall through to the generic message.
  }
  return new ApiError(response.status, `Request failed with status ${response.status}`);
}

async function request<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const response = await fetch(`${env.apiUrl}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json' },
  });
  if (!response.ok) throw await parseError(response);
  return schema.parse(await response.json());
}

export const projectsApi = {
  list(): Promise<ProjectList> {
    return request('/api/projects', projectListSchema);
  },

  async create(input: CreateProjectPayload): Promise<ProjectResponse['project']> {
    const body = await request('/api/projects', projectResponseSchema, {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return body.project;
  },

  async remove(id: string): Promise<void> {
    const response = await fetch(`${env.apiUrl}/api/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw await parseError(response);
  },
};
