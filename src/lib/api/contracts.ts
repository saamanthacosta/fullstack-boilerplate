import { z } from 'zod';

export const PROJECT_STATUSES = ['active', 'planning', 'archived'] as const;

export const projectStatusSchema = z.enum(PROJECT_STATUSES);

export const projectSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  status: projectStatusSchema,
  createdAt: z.iso.datetime(),
});

export const projectListSchema = z.object({
  projects: z.array(projectSchema),
});

export const projectResponseSchema = z.object({
  project: projectSchema,
});

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  status: projectStatusSchema.default('active'),
});

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    issues: z
      .array(
        z.object({
          path: z.array(z.union([z.string(), z.number()])),
          message: z.string(),
        }),
      )
      .optional(),
  }),
});

export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type Project = z.infer<typeof projectSchema>;
export type ProjectList = z.infer<typeof projectListSchema>;
export type ProjectResponse = z.infer<typeof projectResponseSchema>;
export type CreateProjectInput = z.input<typeof createProjectSchema>;
export type CreateProjectPayload = z.output<typeof createProjectSchema>;
export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
