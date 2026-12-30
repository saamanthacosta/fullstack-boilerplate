import { describe, expect, it } from 'vitest';
import {
  BREAKPOINT_ORDER,
  BREAKPOINTS,
  isBreakpointAtLeast,
  resolveBreakpoint,
} from '@/lib/breakpoints';

describe('breakpoints', () => {
  it('resolves every boundary to the expected token', () => {
    expect(resolveBreakpoint(0)).toBe('base');
    expect(resolveBreakpoint(479)).toBe('base');
    expect(resolveBreakpoint(480)).toBe('xs');
    expect(resolveBreakpoint(640)).toBe('sm');
    expect(resolveBreakpoint(768)).toBe('md');
    expect(resolveBreakpoint(1024)).toBe('lg');
    expect(resolveBreakpoint(1280)).toBe('xl');
    expect(resolveBreakpoint(1536)).toBe('2xl');
    expect(resolveBreakpoint(4000)).toBe('2xl');
  });

  it('compares breakpoints in both directions', () => {
    expect(isBreakpointAtLeast('lg', 'md')).toBe(true);
    expect(isBreakpointAtLeast('md', 'lg')).toBe(false);
    expect(isBreakpointAtLeast('base', 'xs')).toBe(false);
    expect(BREAKPOINT_ORDER).toHaveLength(Object.keys(BREAKPOINTS).length + 1);
  });
});
