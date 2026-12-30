import { z } from 'zod';

/** Validated client-side environment (Vite `import.meta.env`). */
const clientEnvSchema = z.object({
  VITE_API_URL: z
    .string()
    .regex(/^(?:|https?:\/\/[^\s]+)$/, 'VITE_API_URL must be empty or an http(s) URL.')
    .default(''),
  VITE_USE_MOCKS: z.enum(['true', 'false']).default('false'),
  DEV: z.boolean().default(false),
});

export interface ClientEnv {
  /** Base URL for the API. Empty string means same-origin. */
  apiUrl: string;
  /** True when the app should start MSW in the browser instead of calling the API. */
  useMocks: boolean;
  /** True while running the Vite dev server. */
  dev: boolean;
}

export function parseClientEnv(source: Record<string, unknown> = {}): ClientEnv {
  const parsed = clientEnvSchema.parse({
    VITE_API_URL: source.VITE_API_URL,
    VITE_USE_MOCKS: source.VITE_USE_MOCKS,
    DEV: source.DEV,
  });
  return {
    apiUrl: parsed.VITE_API_URL.replace(/\/+$/, ''),
    useMocks: parsed.VITE_USE_MOCKS === 'true',
    dev: parsed.DEV,
  };
}

export const env: ClientEnv = parseClientEnv(import.meta.env as Record<string, unknown>);
