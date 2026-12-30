import { beforeEach, describe, expect, it, vi } from 'vitest';

const start = vi.fn(async () => undefined);
vi.mock('@/mocks/browser', () => ({ worker: { start } }));

describe('maybeEnableMocks', () => {
  beforeEach(() => {
    start.mockClear();
  });

  it('does nothing outside development or when mocks are disabled', async () => {
    const { maybeEnableMocks } = await import('@/mocks/enable');
    await expect(maybeEnableMocks({ dev: false, useMocks: true })).resolves.toBe(false);
    await expect(maybeEnableMocks({ dev: true, useMocks: false })).resolves.toBe(false);
    expect(start).not.toHaveBeenCalled();
  });

  it('starts the browser worker when both flags are enabled', async () => {
    const { maybeEnableMocks } = await import('@/mocks/enable');
    await expect(maybeEnableMocks({ dev: true, useMocks: true })).resolves.toBe(true);
    expect(start).toHaveBeenCalledWith({ onUnhandledFrame: 'bypass' });
  });
});
