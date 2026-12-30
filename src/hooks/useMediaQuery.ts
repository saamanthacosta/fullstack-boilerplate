import { useEffect, useState } from 'react';
import {
  BREAKPOINT_ORDER,
  BREAKPOINTS,
  resolveBreakpoint,
  type BreakpointName,
} from '@/lib/breakpoints';

function readMatch(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(query).matches;
}

/**
 * Subscribe to a CSS media query. Use for behavior that CSS cannot express
 * (portals, JS-driven layout); use responsive Tailwind variants for styling.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => readMatch(query));

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia(query);
    const onChange = () => setMatches(mediaQuery.matches);
    onChange();
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** Current breakpoint name (`base`, `xs`, …, `2xl`), updated on resize. */
export function useBreakpoint(): BreakpointName {
  const [width, setWidth] = useState(() =>
    typeof window === 'undefined' ? BREAKPOINTS['2xl'] : window.innerWidth,
  );

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return resolveBreakpoint(width);
}

export { BREAKPOINT_ORDER, BREAKPOINTS };
export type { BreakpointName };
