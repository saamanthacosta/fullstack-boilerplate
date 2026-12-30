import { afterEach, describe, expect, it, vi } from 'vitest';

describe('main entrypoint', () => {
  afterEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    document.body.innerHTML = '';
  });

  it('mounts the React app under StrictMode', async () => {
    const render = vi.fn();
    const createRoot = vi.fn(() => ({ render }));
    vi.doMock('react-dom/client', () => ({ createRoot }));
    document.body.innerHTML = '<div id="root"></div>';

    await import('@/main');
    expect(createRoot).toHaveBeenCalledWith(document.getElementById('root'));
    expect(render).toHaveBeenCalledTimes(1);
  });

  it('throws when the root element is missing', async () => {
    const createRoot = vi.fn(() => ({ render: vi.fn() }));
    vi.doMock('react-dom/client', () => ({ createRoot }));
    document.body.innerHTML = '';

    await expect(import('@/main')).rejects.toThrow('Root element #root was not found.');
  });
});
