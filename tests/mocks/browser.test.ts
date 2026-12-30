import { describe, expect, it, vi } from 'vitest';

vi.mock('msw/browser', () => ({
  setupWorker: vi.fn((...handlers: unknown[]) => ({ handlers })),
}));

describe('mock browser worker', () => {
  it('registers every handler with the MSW service worker', async () => {
    const { setupWorker } = await import('msw/browser');
    const { worker } = await import('@/mocks/browser');
    const { handlers } = await import('@/mocks/handlers');
    expect(setupWorker).toHaveBeenCalledWith(...handlers);
    expect((worker as unknown as { handlers: unknown[] }).handlers).toEqual(handlers);
  });
});
