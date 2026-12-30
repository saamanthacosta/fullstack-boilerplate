import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useBreakpoint, useMediaQuery } from '@/hooks/useMediaQuery';

describe('useMediaQuery', () => {
  it('subscribes to media query changes and cleans up', () => {
    let matches = false;
    let listener: ((event: MediaQueryListEvent) => void) | undefined;
    const addEventListener = vi.fn((_event: string, next: (event: MediaQueryListEvent) => void) => {
      listener = next;
    });
    const removeEventListener = vi.fn();
    const original = window.matchMedia;
    window.matchMedia = vi.fn((query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener,
      removeEventListener,
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;

    const { result, rerender, unmount } = renderHook(({ query }) => useMediaQuery(query), {
      initialProps: { query: '(min-width: 800px)' },
    });
    expect(result.current).toBe(false);
    expect(addEventListener).toHaveBeenCalledWith('change', expect.any(Function));

    act(() => {
      matches = true;
      listener?.({ matches: true } as MediaQueryListEvent);
    });
    expect(result.current).toBe(true);

    rerender({ query: '(min-width: 1200px)' });
    expect(addEventListener).toHaveBeenCalledTimes(2);
    expect(removeEventListener).toHaveBeenCalledTimes(1);
    unmount();
    expect(removeEventListener).toHaveBeenCalledTimes(2);
    window.matchMedia = original;
  });

  it('returns false when matchMedia is unavailable', () => {
    const original = window.matchMedia;
    window.matchMedia = undefined as unknown as typeof window.matchMedia;
    const { result } = renderHook(() => useMediaQuery('(prefers-reduced-motion: reduce)'));
    expect(result.current).toBe(false);
    window.matchMedia = original;
  });
});

describe('useBreakpoint', () => {
  it('updates on resize and cleans up', () => {
    window.innerWidth = 1024;
    const { result, unmount } = renderHook(() => useBreakpoint());
    expect(result.current).toBe('lg');

    act(() => {
      window.innerWidth = 900;
      window.dispatchEvent(new Event('resize'));
    });
    expect(result.current).toBe('md');

    act(() => {
      window.innerWidth = 500;
      window.dispatchEvent(new Event('resize'));
    });
    expect(result.current).toBe('xs');
    unmount();
  });

  it('exposes shared breakpoint constants', async () => {
    const mod = await import('@/hooks/useMediaQuery');
    expect(mod.BREAKPOINTS.md).toBe(768);
    expect(mod.BREAKPOINT_ORDER).toContain('base');
  });
});
