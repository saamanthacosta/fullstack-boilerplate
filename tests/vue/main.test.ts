import { afterEach, describe, expect, it, vi } from 'vitest';

describe('Vue main entrypoint', () => {
  afterEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    document.body.innerHTML = '';
  });

  it('mounts the Vue app on #app with Pinia, the router, and Vue Query', async () => {
    const mount = vi.fn();
    const app = { use: vi.fn(), mount };
    app.use.mockReturnValue(app);
    vi.doMock('vue', async (original) => ({
      ...(await original<typeof import('vue')>()),
      createApp: vi.fn(() => app),
    }));
    document.body.innerHTML = '<div id="app"></div>';
    await import('@/vue/main');
    expect(app.use).toHaveBeenCalledTimes(3);
    expect(app.use.mock.calls[0]?.[0]).toBeDefined();
    expect(mount).toHaveBeenCalledWith(document.getElementById('app'));
  });

  it('throws when #app is missing', async () => {
    vi.doMock('vue', async (original) => ({
      ...(await original<typeof import('vue')>()),
      createApp: vi.fn(() => ({ use: vi.fn(), mount: vi.fn() })),
    }));
    document.body.innerHTML = '';
    await expect(import('@/vue/main')).rejects.toThrow('Root element #app was not found.');
  });
});
