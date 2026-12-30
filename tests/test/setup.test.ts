import { describe, expect, it, vi } from 'vitest';

describe('test setup mocks', () => {
  it('provides configurable matchMedia listeners', () => {
    const query = window.matchMedia('(min-width: 600px)');
    expect(query.matches).toBe(false);
    expect(query.media).toBe('(min-width: 600px)');
    const listener = vi.fn();
    query.addListener(listener);
    query.removeListener(listener);
    query.addEventListener('change', listener);
    query.removeEventListener('change', listener);
    expect(query.dispatchEvent(new Event('change'))).toBe(false);
  });

  it('provides ResizeObserver, IntersectionObserver, and DOM method mocks', () => {
    const resize = new ResizeObserver(() => undefined);
    expect(resize.observe(document.body)).toBeUndefined();
    expect(resize.unobserve(document.body)).toBeUndefined();
    expect(resize.disconnect()).toBeUndefined();

    const intersection = new IntersectionObserver(() => undefined);
    expect(intersection.root).toBeNull();
    expect(intersection.rootMargin).toBe('0px');
    expect(intersection.thresholds).toEqual([0]);
    expect(intersection.takeRecords()).toEqual([]);
    expect(intersection.observe(document.body)).toBeUndefined();
    expect(intersection.unobserve(document.body)).toBeUndefined();
    expect(intersection.disconnect()).toBeUndefined();

    const element = document.createElement('div');
    expect(element.scrollIntoView()).toBeUndefined();
    expect(element.hasPointerCapture(1)).toBe(false);
    expect(element.setPointerCapture(1)).toBeUndefined();
    expect(element.releasePointerCapture(1)).toBeUndefined();
    expect(window.scrollTo(0, 0)).toBeUndefined();
  });
});
