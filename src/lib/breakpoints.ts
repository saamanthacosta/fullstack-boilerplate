/**
 * Breakpoint tokens in pixels, mirroring `--breakpoint-*` in
 * `src/styles/theme.css`. `npm run check:theme` fails when they drift apart.
 */
export const BREAKPOINTS = {
  xs: 480,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;
export type BreakpointName = 'base' | Breakpoint;

export const BREAKPOINT_ORDER: readonly BreakpointName[] = [
  'base',
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
];

/** Return the active breakpoint for a viewport width. */
export function resolveBreakpoint(width: number): BreakpointName {
  let current: BreakpointName = 'base';
  for (const name of BREAKPOINT_ORDER) {
    if (name === 'base') continue;
    if (width >= BREAKPOINTS[name]) current = name;
  }
  return current;
}

/** True when `current` is at or above `target` in the breakpoint scale. */
export function isBreakpointAtLeast(current: BreakpointName, target: Breakpoint): boolean {
  return BREAKPOINT_ORDER.indexOf(current) >= BREAKPOINT_ORDER.indexOf(target);
}
