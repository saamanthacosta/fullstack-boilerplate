/**
 * Color-palette catalog for the UI theme.
 *
 * Each palette id matches a `[data-palette="<id>"]` block in
 * `src/styles/theme.css`, which defines the brand tokens for light and dark
 * mode. `npm run check:theme` fails if a palette is missing a light or dark
 * block, has unknown ids, or misses WCAG contrast in either mode.
 *
 * 8 families × 3 types (soft / classic / bold) = 24 options.
 */

export const PALETTE_FAMILIES = [
  { id: 'blue', label: 'Blue', description: 'Cool and dependable, from airy sky to deep cobalt.' },
  {
    id: 'green',
    label: 'Green',
    description: 'Grounded and calm, from soft mint to vivid emerald.',
  },
  { id: 'red', label: 'Red', description: 'Warm and decisive, from soft coral to bold cherry.' },
  {
    id: 'yellow',
    label: 'Yellow',
    description: 'Sunny and optimistic, from pale lemon to rich honey.',
  },
  {
    id: 'orange',
    label: 'Orange',
    description: 'Energetic and friendly, from soft peach to deep ember.',
  },
  {
    id: 'pink',
    label: 'Pink',
    description: 'Playful and expressive, from blush to vivid magenta.',
  },
  { id: 'purple', label: 'Purple', description: 'Creative and rich, from lavender to deep plum.' },
  {
    id: 'neutral',
    label: 'Black / Grey',
    description: 'Timeless monochrome, from silver to graphite and onyx.',
  },
] as const;

export const PALETTE_VARIANTS = [
  { id: 'soft', label: 'Soft', description: 'Gentler, lighter-touch tint.' },
  { id: 'classic', label: 'Classic', description: 'Balanced everyday expression.' },
  { id: 'bold', label: 'Bold', description: 'Deeper, higher-impact expression.' },
] as const;

export const PALETTES = [
  {
    id: 'blue-sky',
    name: 'Sky',
    family: 'blue',
    variant: 'soft',
    description: 'Airy azure with pale sky tints.',
  },
  {
    id: 'blue-ocean',
    name: 'Ocean',
    family: 'blue',
    variant: 'classic',
    description: 'Clear, dependable ocean blue.',
  },
  {
    id: 'blue-cobalt',
    name: 'Cobalt',
    family: 'blue',
    variant: 'bold',
    description: 'Rich, saturated cobalt with indigo depth.',
  },
  {
    id: 'green-mint',
    name: 'Mint',
    family: 'green',
    variant: 'soft',
    description: 'Fresh teal-mint with airy highlights.',
  },
  {
    id: 'green-forest',
    name: 'Forest',
    family: 'green',
    variant: 'classic',
    description: 'Grounded evergreen — the default boilerplate palette.',
  },
  {
    id: 'green-emerald',
    name: 'Emerald',
    family: 'green',
    variant: 'bold',
    description: 'Vivid jewel green with strong presence.',
  },
  {
    id: 'red-coral',
    name: 'Coral',
    family: 'red',
    variant: 'soft',
    description: 'Warm coral red with soft blush tints.',
  },
  {
    id: 'red-crimson',
    name: 'Crimson',
    family: 'red',
    variant: 'classic',
    description: 'Classic deep red with confident contrast.',
  },
  {
    id: 'red-cherry',
    name: 'Cherry',
    family: 'red',
    variant: 'bold',
    description: 'Bright, punchy cherry red.',
  },
  {
    id: 'yellow-lemon',
    name: 'Lemon',
    family: 'yellow',
    variant: 'soft',
    description: 'Pale lemon highlights with an olive-gold anchor.',
  },
  {
    id: 'yellow-gold',
    name: 'Gold',
    family: 'yellow',
    variant: 'classic',
    description: 'Warm gold with creamy yellow tints.',
  },
  {
    id: 'yellow-honey',
    name: 'Honey',
    family: 'yellow',
    variant: 'bold',
    description: 'Rich honey amber with a toasted glow.',
  },
  {
    id: 'orange-peach',
    name: 'Peach',
    family: 'orange',
    variant: 'soft',
    description: 'Soft peach-orange with gentle apricot tints.',
  },
  {
    id: 'orange-tangerine',
    name: 'Tangerine',
    family: 'orange',
    variant: 'classic',
    description: 'Bright tangerine with juicy warmth.',
  },
  {
    id: 'orange-ember',
    name: 'Ember',
    family: 'orange',
    variant: 'bold',
    description: 'Deep burnt orange with a glowing core.',
  },
  {
    id: 'pink-blush',
    name: 'Blush',
    family: 'pink',
    variant: 'soft',
    description: 'Soft rose-pink with delicate blush tints.',
  },
  {
    id: 'pink-rose',
    name: 'Rose',
    family: 'pink',
    variant: 'classic',
    description: 'Classic rose pink with saturated warmth.',
  },
  {
    id: 'pink-magenta',
    name: 'Magenta',
    family: 'pink',
    variant: 'bold',
    description: 'Electric magenta with bold fuchsia energy.',
  },
  {
    id: 'purple-lavender',
    name: 'Lavender',
    family: 'purple',
    variant: 'soft',
    description: 'Dreamy lavender with soft violet tints.',
  },
  {
    id: 'purple-violet',
    name: 'Violet',
    family: 'purple',
    variant: 'classic',
    description: 'Balanced violet with rich purple depth.',
  },
  {
    id: 'purple-plum',
    name: 'Plum',
    family: 'purple',
    variant: 'bold',
    description: 'Deep plum with dramatic orchid highlights.',
  },
  {
    id: 'neutral-silver',
    name: 'Silver',
    family: 'neutral',
    variant: 'soft',
    description: 'Cool slate-grey with airy silver tints.',
  },
  {
    id: 'neutral-graphite',
    name: 'Graphite',
    family: 'neutral',
    variant: 'classic',
    description: 'Balanced graphite grey for quiet interfaces.',
  },
  {
    id: 'neutral-onyx',
    name: 'Onyx',
    family: 'neutral',
    variant: 'bold',
    description: 'High-contrast ink black and true neutral grey.',
  },
] as const;

export type Palette = (typeof PALETTES)[number];
export type PaletteId = Palette['id'];
export type PaletteFamilyId = Palette['family'];
export type PaletteVariantId = Palette['variant'];
export type PaletteFamily = (typeof PALETTE_FAMILIES)[number];
export type PaletteVariant = (typeof PALETTE_VARIANTS)[number];

export const DEFAULT_PALETTE_ID: PaletteId = 'green-forest';
export const PALETTE_STORAGE_KEY = 'ui-palette';

const PALETTE_IDS = new Set<string>(PALETTES.map((palette) => palette.id));

export function isPaletteId(value: unknown): value is PaletteId {
  return typeof value === 'string' && PALETTE_IDS.has(value);
}

export function getPalette(id: PaletteId): Palette {
  return PALETTES.find((palette) => palette.id === id) ?? PALETTES[4];
}

export function getPaletteFamily(id: PaletteFamilyId): PaletteFamily {
  return PALETTE_FAMILIES.find((family) => family.id === id) ?? PALETTE_FAMILIES[0];
}

export function getPaletteVariant(id: PaletteVariantId): PaletteVariant {
  return PALETTE_VARIANTS.find((variant) => variant.id === id) ?? PALETTE_VARIANTS[0];
}

export function palettesForFamily(family: PaletteFamilyId): readonly Palette[] {
  return PALETTES.filter((palette) => palette.family === family);
}
