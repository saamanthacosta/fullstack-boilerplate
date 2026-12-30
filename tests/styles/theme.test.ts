import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(process.cwd(), 'src/styles/theme.css'), 'utf8');

describe('theme stylesheet', () => {
  it('defines semantic tokens, 24 palettes, breakpoints, and modal/click motion', () => {
    expect(css).toContain('@custom-variant dark');
    expect(css).toContain('--color-background');
    expect(css.match(/\[data-palette=['"]/g)?.length ?? 0).toBeGreaterThanOrEqual(24);
    expect(css).toContain('--breakpoint-lg');
    expect(css).toContain('@keyframes modal-overlay-in');
    expect(css).toContain('@keyframes modal-drawer-in');
    expect(css).toContain('@keyframes modal-dialog-in');
    expect(css).toContain('@keyframes press-pop');
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).toContain(".modal-content[data-state='open']");
  });
});
