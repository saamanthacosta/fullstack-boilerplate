import { describe, expect, it } from 'vitest';
import * as theme from '@/vue/components/theme';

describe('Vue theme barrel', () => {
  it('exports the theme components', () => {
    expect(theme.ThemeControls).toBeTruthy();
    expect(theme.ThemePanel).toBeTruthy();
  });
});
