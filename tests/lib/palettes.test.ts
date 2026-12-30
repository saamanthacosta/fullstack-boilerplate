import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PALETTE_ID,
  PALETTES,
  PALETTE_FAMILIES,
  PALETTE_STORAGE_KEY,
  PALETTE_VARIANTS,
  getPalette,
  getPaletteFamily,
  getPaletteVariant,
  isPaletteId,
  palettesForFamily,
  type PaletteFamilyId,
  type PaletteId,
  type PaletteVariantId,
} from '@/lib/palettes';

describe('palette catalog', () => {
  it('exposes 8 families x 3 variants = 24 unique palettes', () => {
    expect(PALETTE_FAMILIES).toHaveLength(8);
    expect(PALETTE_VARIANTS).toHaveLength(3);
    expect(PALETTES).toHaveLength(24);
    expect(new Set(PALETTES.map((palette) => palette.id)).size).toBe(24);
    expect(isPaletteId(DEFAULT_PALETTE_ID)).toBe(true);
    expect(PALETTE_STORAGE_KEY).toBe('ui-palette');
  });

  it('looks up palettes, families, variants, and falls back safely', () => {
    expect(getPalette('blue-cobalt').name).toBe('Cobalt');
    expect(getPalette('not-real' as PaletteId).id).toBe(DEFAULT_PALETTE_ID);
    expect(getPaletteFamily('purple').label).toBe('Purple');
    expect(getPaletteFamily('not-real' as PaletteFamilyId).id).toBe('blue');
    expect(getPaletteVariant('bold').label).toBe('Bold');
    expect(getPaletteVariant('not-real' as PaletteVariantId).id).toBe('soft');
    expect(palettesForFamily('green').map((palette) => palette.id)).toEqual([
      'green-mint',
      'green-forest',
      'green-emerald',
    ]);
    expect(isPaletteId('blue-cobalt')).toBe(true);
    expect(isPaletteId('blue-cobalt ')).toBe(false);
    expect(isPaletteId(null)).toBe(false);
    expect(isPaletteId(42)).toBe(false);
  });
});
