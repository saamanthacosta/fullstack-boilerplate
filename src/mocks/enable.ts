import { env, type ClientEnv } from '@/lib/env';

/**
 * Start MSW in the browser when `VITE_USE_MOCKS=true` during development.
 * Returns true when the worker was started.
 */
export async function maybeEnableMocks(
  flags: Pick<ClientEnv, 'useMocks' | 'dev'> = env,
): Promise<boolean> {
  if (!flags.dev || !flags.useMocks) return false;
  const { worker } = await import('./browser');
  await worker.start({ onUnhandledFrame: 'bypass' });
  return true;
}
