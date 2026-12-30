import 'dotenv/config';
import { resolve } from 'node:path';
import { z } from 'zod';

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8787),
  DATABASE_URL: z.string().min(1).default('file:./server/dev.db'),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Resolve `file:./relative.db` against the repo root so Prisma CLI and runtime agree. */
export function resolveDatabaseUrl(raw: string, cwd: string = process.cwd()): string {
  if (raw.startsWith('file:./')) return `file:${resolve(cwd, raw.slice('file:./'.length))}`;
  return raw;
}

export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  return serverEnvSchema.parse(source);
}

export const serverEnv = parseServerEnv(process.env);
