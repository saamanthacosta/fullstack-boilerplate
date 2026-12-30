import { describe, expect, it } from 'vitest';
import * as theme from '@/components/theme';

describe('theme barrel', () => {
  it('exports the public theme components', () => {
    expect(typeof theme.ThemeControls).toBe('function');
    expect(typeof theme.ThemePanel).toBe('function');
    expect(typeof theme.ColorModeMenu).toBe('function');
    expect(typeof theme.ColorPaletteMenu).toBe('function');
  });
});
