#!/usr/bin/env node
/**
 * Validate the UI theme contract encoded in `src/styles/theme.css`:
 *
 * 1. Token parity — `:root` (light) and `.dark` (dark) declare identical names.
 * 2. Mapping — every `--color-*` in `@theme inline` resolves to a raw token.
 * 3. Contrast — every foreground/background pair the UI renders meets WCAG AA
 *    (4.5:1 text, 3:1 non-text) in light, dark, and every color palette in both
 *    modes.
 * 4. Palettes — every `data-palette` id from `src/lib/palettes.ts` has a light
 *    and a dark CSS block declaring the same brand tokens, with no unknown ids.
 * 5. Breakpoints — `--breakpoint-*` tokens match `src/lib/breakpoints.ts`.
 *
 * Usage:
 *   node scripts/check-theme.mjs          # fail on any violation
 *   node scripts/check-theme.mjs --list   # inventory only
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const THEME_CSS = join(ROOT, 'src/styles/theme.css');
const BREAKPOINTS_TS = join(ROOT, 'src/lib/breakpoints.ts');
const PALETTES_TS = join(ROOT, 'src/lib/palettes.ts');

const listOnly = new Set(process.argv.slice(2)).has('--list');

/** [foreground, background, minimum ratio] pairs rendered by the base components. */
const PAIRS = [
  // Body + muted text on all surfaces.
  ['--color-foreground', '--color-background', 4.5],
  ['--color-foreground', '--color-surface', 4.5],
  ['--color-foreground', '--color-surface-muted', 4.5],
  ['--color-muted-foreground', '--color-background', 4.5],
  ['--color-muted-foreground', '--color-surface', 4.5],
  ['--color-muted-foreground', '--color-surface-muted', 4.5],
  // Primary is used for links, selected labels, and soft badges on surfaces.
  ['--color-primary', '--color-background', 4.5],
  ['--color-primary', '--color-surface', 4.5],
  ['--color-primary', '--color-surface-muted', 4.5],
  ['--color-primary-hover', '--color-background', 4.5],
  ['--color-primary-hover', '--color-surface', 4.5],
  // Filled controls.
  ['--color-primary-foreground', '--color-primary', 4.5],
  ['--color-primary-foreground', '--color-primary-hover', 4.5],
  ['--color-secondary-foreground', '--color-secondary', 4.5],
  ['--color-accent-foreground', '--color-accent', 4.5],
  ['--color-destructive-foreground', '--color-destructive', 4.5],
  ['--color-destructive-foreground', '--color-destructive-hover', 4.5],
  // Muted text can sit inside tinted secondary/accent surfaces.
  ['--color-muted-foreground', '--color-secondary', 4.5],
  ['--color-muted-foreground', '--color-accent', 4.5],
  // Status text on its tinted surface and directly on page surfaces.
  ['--color-destructive', '--color-destructive-surface', 4.5],
  ['--color-destructive', '--color-background', 4.5],
  ['--color-destructive', '--color-surface', 4.5],
  ['--color-success', '--color-success-surface', 4.5],
  ['--color-success', '--color-background', 4.5],
  ['--color-success', '--color-surface', 4.5],
  ['--color-warning', '--color-warning-surface', 4.5],
  ['--color-warning', '--color-background', 4.5],
  ['--color-warning', '--color-surface', 4.5],
  ['--color-info', '--color-info-surface', 4.5],
  ['--color-info', '--color-background', 4.5],
  ['--color-info', '--color-surface', 4.5],
  // Non-text UI: input boundaries and focus rings need 3:1.
  ['--color-input', '--color-background', 3],
  ['--color-input', '--color-surface', 3],
  ['--color-ring', '--color-background', 3],
  ['--color-ring', '--color-surface', 3],
  ['--color-ring', '--color-surface-muted', 3],
];

/** Required palette families and types (the menu contract). */
const EXPECTED_FAMILIES = ['blue', 'green', 'red', 'yellow', 'orange', 'pink', 'purple', 'neutral'];
const EXPECTED_VARIANTS = ['soft', 'classic', 'bold'];

/** Tokens every palette block must override in both light and dark mode. */
const PALETTE_TOKENS = [
  '--primary',
  '--primary-hover',
  '--primary-foreground',
  '--secondary',
  '--accent',
  '--accent-foreground',
  '--ring',
];

const css = readFileSync(THEME_CSS, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function blockBody(pattern) {
  const match = css.match(pattern);
  return match ? match[1] : null;
}

function declarations(body) {
  const map = new Map();
  if (body === null) return map;
  for (const match of body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    map.set(match[1], match[2].trim());
  }
  return map;
}

const light = declarations(blockBody(/:root\s*\{([^}]*)\}/));
const dark = declarations(blockBody(/\.dark\s*\{([^}]*)\}/));
const inline = declarations(blockBody(/@theme\s+inline\s*\{([^}]*)\}/));
const theme = declarations(blockBody(/@theme\s*\{([^}]*)\}/));

// ---- Palette metadata from src/lib/palettes.ts ------------------------------

const palettesSource = readFileSync(PALETTES_TS, 'utf8');
const familiesBlock = palettesSource.match(
  /export const PALETTE_FAMILIES\s*=\s*\[([\s\S]*?)\]\s*as const;/,
);
const variantsBlock = palettesSource.match(
  /export const PALETTE_VARIANTS\s*=\s*\[([\s\S]*?)\]\s*as const;/,
);
const palettesBlock = palettesSource.match(
  /export const PALETTES\s*=\s*\[([\s\S]*?)\]\s*as const;/,
);
const defaultPaletteMatch = palettesSource.match(
  /export const DEFAULT_PALETTE_ID:\s*PaletteId\s*=\s*'([a-z0-9-]+)'/,
);

const familyIds = familiesBlock
  ? [...familiesBlock[1].matchAll(/\bid:\s*'([a-z0-9-]+)'/g)].map((match) => match[1])
  : [];
const variantIds = variantsBlock
  ? [...variantsBlock[1].matchAll(/\bid:\s*'([a-z0-9-]+)'/g)].map((match) => match[1])
  : [];
const paletteMeta = palettesBlock
  ? [
      ...palettesBlock[1].matchAll(
        /\{\s*id:\s*'([a-z0-9-]+)',\s*name:\s*'[^']*',\s*family:\s*'([a-z0-9-]+)',\s*variant:\s*'([a-z0-9-]+)'/g,
      ),
    ].map((match) => ({ id: match[1], family: match[2], variant: match[3] }))
  : [];
const defaultPaletteId = defaultPaletteMatch ? defaultPaletteMatch[1] : null;

// ---- Palette blocks from theme.css -----------------------------------------

function parsePaletteBlocks(source) {
  const lightBlocks = new Map();
  const darkBlocks = new Map();
  const malformedDark = [];

  for (const match of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = match[1].trim().replace(/\s+/g, ' ');
    const body = declarations(match[2]);
    if (!selector.includes('data-palette')) continue;

    const selectors = selector.split(',').map((part) => part.trim());
    const exactLight =
      selectors.length === 1 && selectors[0].match(/^\[data-palette=['"]([a-z0-9-]+)["']\]$/);
    if (exactLight) {
      lightBlocks.set(exactLight[1], body);
      continue;
    }

    const darkRoot = selectors
      .map((part) => part.match(/^\.dark\[data-palette=['"]([a-z0-9-]+)["']\]$/))
      .filter(Boolean);
    const darkNested = selectors
      .map((part) => part.match(/^\.dark \[data-palette=['"]([a-z0-9-]+)["']\]$/))
      .filter(Boolean);

    if (darkRoot.length === 1 && darkNested.length === 1 && darkRoot[0][1] === darkNested[0][1]) {
      darkBlocks.set(darkRoot[0][1], body);
    } else {
      malformedDark.push(selector);
    }
  }

  return { lightBlocks, darkBlocks, malformedDark };
}

const { lightBlocks, darkBlocks, malformedDark } = parsePaletteBlocks(css);

// ---- Contrast helpers -------------------------------------------------------

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function resolve(name, tokens, seen = new Set()) {
  if (seen.has(name)) return null;
  const next = new Set(seen).add(name);
  const raw = inline.get(name) ?? tokens.get(name);
  if (raw === undefined) return null;
  const reference = raw.match(/^var\(\s*(--[a-z0-9-]+)\s*\)$/i);
  if (reference) return resolve(reference[1], tokens, next);
  return HEX.test(raw) ? raw.toLowerCase() : null;
}

function channel(hex, offset) {
  const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const full = hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex;
  return 0.2126 * channel(full, 1) + 0.7152 * channel(full, 3) + 0.0722 * channel(full, 5);
}

function contrast(a, b) {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function checkContrast(label, tokens, violations) {
  let checked = 0;
  for (const [foreground, background, minimum] of PAIRS) {
    const fg = resolve(foreground, tokens);
    const bg = resolve(background, tokens);
    checked += 1;
    if (fg === null || bg === null) {
      violations.push(`${label}: cannot resolve ${foreground} on ${background}`);
      continue;
    }
    const ratio = contrast(fg, bg);
    if (ratio < minimum) {
      violations.push(
        `${label}: ${foreground} (${fg}) on ${background} (${bg}) is ${ratio.toFixed(2)}:1, needs ${minimum}:1`,
      );
    }
  }
  return checked;
}

if (listOnly) {
  console.log(`Light base tokens (${light.size})`);
  for (const [name, value] of light) console.log(`  ${name}: ${value}`);
  console.log(`\nDark base tokens (${dark.size})`);
  for (const [name, value] of dark) console.log(`  ${name}: ${value}`);
  console.log(`\nInline color mappings (${inline.size})`);
  for (const [name, value] of inline) console.log(`  ${name}: ${value}`);
  console.log(`\nPalettes (${paletteMeta.length})`);
  for (const palette of paletteMeta) {
    console.log(`  ${palette.id} (${palette.family} / ${palette.variant})`);
  }
  process.exit(0);
}

const violations = [];

// 1. Light/dark parity.
for (const name of light.keys()) {
  if (!dark.has(name)) violations.push(`token missing from .dark: ${name}`);
}
for (const name of dark.keys()) {
  if (!light.has(name)) violations.push(`token missing from :root: ${name}`);
}

// 2. Every inline color mapping resolves in both modes.
for (const name of inline.keys()) {
  for (const [mode, tokens] of [
    ['light', light],
    ['dark', dark],
  ]) {
    if (resolve(name, tokens) === null) {
      violations.push(`${mode}: ${name} does not resolve to a hex token`);
    }
  }
}

// 3. Base contrast (default palette).
let checkedPairs = 0;
checkedPairs += checkContrast('light', light, violations);
checkedPairs += checkContrast('dark', dark, violations);

// 4. Palette metadata + CSS blocks.
if (!familiesBlock) violations.push('could not parse PALETTE_FAMILIES from src/lib/palettes.ts');
if (!variantsBlock) violations.push('could not parse PALETTE_VARIANTS from src/lib/palettes.ts');
if (!palettesBlock) violations.push('could not parse PALETTES from src/lib/palettes.ts');
if (!defaultPaletteId)
  violations.push('could not parse DEFAULT_PALETTE_ID from src/lib/palettes.ts');
for (const family of EXPECTED_FAMILIES) {
  if (!familyIds.includes(family)) {
    violations.push(`palette family "${family}" is missing from PALETTE_FAMILIES in palettes.ts`);
  }
}
for (const family of familyIds) {
  if (!EXPECTED_FAMILIES.includes(family)) {
    violations.push(`unexpected palette family "${family}" in palettes.ts`);
  }
}
for (const variant of EXPECTED_VARIANTS) {
  if (!variantIds.includes(variant)) {
    violations.push(`palette type "${variant}" is missing from PALETTE_VARIANTS in palettes.ts`);
  }
}
for (const variant of variantIds) {
  if (!EXPECTED_VARIANTS.includes(variant)) {
    violations.push(`unexpected palette type "${variant}" in palettes.ts`);
  }
}
if (paletteMeta.length === 0) {
  violations.push('no palettes parsed from src/lib/palettes.ts');
}

const metaIds = new Set(paletteMeta.map((palette) => palette.id));
const seenIds = new Set();
for (const palette of paletteMeta) {
  if (seenIds.has(palette.id))
    violations.push(`duplicate palette id in palettes.ts: ${palette.id}`);
  seenIds.add(palette.id);
  if (!familyIds.includes(palette.family)) {
    violations.push(`palette "${palette.id}" uses unknown family "${palette.family}"`);
  }
  if (!variantIds.includes(palette.variant)) {
    violations.push(`palette "${palette.id}" uses unknown variant "${palette.variant}"`);
  }
  if (!palette.id.startsWith(`${palette.family}-`)) {
    violations.push(`palette "${palette.id}" should start with "${palette.family}-"`);
  }
}
if (defaultPaletteId && !metaIds.has(defaultPaletteId)) {
  violations.push(`DEFAULT_PALETTE_ID "${defaultPaletteId}" is not in PALETTES`);
}

for (const family of familyIds) {
  for (const variant of variantIds) {
    const count = paletteMeta.filter((p) => p.family === family && p.variant === variant).length;
    if (count !== 1) {
      violations.push(`family "${family}" needs exactly one "${variant}" palette, found ${count}`);
    }
  }
}

for (const selector of malformedDark) {
  violations.push(`malformed dark palette selector (expected .dark[id], .dark [id]): ${selector}`);
}

for (const id of metaIds) {
  if (!lightBlocks.has(id)) violations.push(`palette "${id}" is missing a light CSS block`);
  if (!darkBlocks.has(id)) violations.push(`palette "${id}" is missing a dark CSS block`);
}
for (const id of lightBlocks.keys()) {
  if (!metaIds.has(id))
    violations.push(`light CSS block [data-palette="${id}"] is not in palettes.ts`);
}
for (const id of darkBlocks.keys()) {
  if (!metaIds.has(id)) violations.push(`dark CSS block for "${id}" is not in palettes.ts`);
}

const brandTokens = PALETTE_TOKENS;
for (const palette of paletteMeta) {
  const paletteLight = lightBlocks.get(palette.id);
  const paletteDark = darkBlocks.get(palette.id);
  if (!paletteLight || !paletteDark) continue;

  const lightNames = [...paletteLight.keys()].sort();
  const darkNames = [...paletteDark.keys()].sort();
  const expected = [...brandTokens].sort();

  for (const [mode, names] of [
    ['light', lightNames],
    ['dark', darkNames],
  ]) {
    for (const token of expected) {
      if (!names.includes(token)) {
        violations.push(`palette "${palette.id}" [${mode}] is missing ${token}`);
      }
    }
    for (const token of names) {
      if (!expected.includes(token)) {
        violations.push(
          `palette "${palette.id}" [${mode}] overrides ${token}; palette blocks may only override brand tokens`,
        );
      }
    }
  }

  const effectiveLight = new Map([...light, ...paletteLight]);
  const effectiveDark = new Map([...dark, ...paletteDark]);
  checkedPairs += checkContrast(`palette "${palette.id}" [light]`, effectiveLight, violations);
  checkedPairs += checkContrast(`palette "${palette.id}" [dark]`, effectiveDark, violations);
}

// The base blocks are the fallback before JS runs; they must match the default palette.
if (defaultPaletteId && lightBlocks.has(defaultPaletteId) && darkBlocks.has(defaultPaletteId)) {
  for (const token of brandTokens) {
    if (
      light.get(token)?.toLowerCase() !==
      lightBlocks.get(defaultPaletteId).get(token)?.toLowerCase()
    ) {
      violations.push(
        `:root ${token} (${light.get(token)}) must match default palette "${defaultPaletteId}" (${lightBlocks.get(defaultPaletteId).get(token)})`,
      );
    }
    if (
      dark.get(token)?.toLowerCase() !== darkBlocks.get(defaultPaletteId).get(token)?.toLowerCase()
    ) {
      violations.push(
        `.dark ${token} (${dark.get(token)}) must match default palette "${defaultPaletteId}" (${darkBlocks.get(defaultPaletteId).get(token)})`,
      );
    }
  }
}

// 5. Breakpoint parity with TypeScript.
const cssBreakpoints = new Map();
for (const [name, value] of theme) {
  if (!name.startsWith('--breakpoint-')) continue;
  const match = value.match(/^([0-9.]+)rem$/);
  if (!match) {
    violations.push(`${name}: expected a rem value, got "${value}"`);
    continue;
  }
  cssBreakpoints.set(name.replace('--breakpoint-', ''), Math.round(Number(match[1]) * 16));
}

const tsSource = readFileSync(BREAKPOINTS_TS, 'utf8');
const tsBlock = tsSource.match(/export const BREAKPOINTS\s*=\s*\{([\s\S]*?)\}\s*as const/);
const tsBreakpoints = new Map();
if (!tsBlock) {
  violations.push('could not parse BREAKPOINTS from src/lib/breakpoints.ts');
} else {
  for (const match of tsBlock[1].matchAll(/(?:'([a-z0-9]+)'|([a-z0-9]+)):\s*(\d+)/g)) {
    tsBreakpoints.set(match[1] ?? match[2], Number(match[3]));
  }
}

for (const [name, px] of cssBreakpoints) {
  if (!tsBreakpoints.has(name)) {
    violations.push(`breakpoint "${name}" (${px}px) is missing from src/lib/breakpoints.ts`);
  } else if (tsBreakpoints.get(name) !== px) {
    violations.push(
      `breakpoint "${name}" is ${px}px in theme.css but ${tsBreakpoints.get(name)}px in breakpoints.ts`,
    );
  }
}
for (const name of tsBreakpoints.keys()) {
  if (!cssBreakpoints.has(name)) {
    violations.push(`breakpoint "${name}" in breakpoints.ts is missing from theme.css`);
  }
}

console.log('Theme check');
console.log(`  base tokens: light ${light.size}, dark ${dark.size}, inline colors ${inline.size}`);
console.log(
  `  palettes: ${paletteMeta.length} (${familyIds.length} families × ${variantIds.length} types: ${familyIds.join(', ')})`,
);
console.log(
  `  default palette: ${defaultPaletteId ?? 'unknown'} (base :root/.dark blocks mirror it)`,
);
console.log(
  `  contrast pairs checked: ${checkedPairs} (base light/dark + every palette light/dark)`,
);
console.log(
  `  breakpoints: ${[...cssBreakpoints.entries()].map(([name, px]) => `${name}=${px}px`).join(', ')}`,
);

if (violations.length > 0) {
  console.error(`\nTheme check failed with ${violations.length} violation(s):`);
  for (const violation of violations) console.error(`  - ${violation}`);
  process.exit(1);
}

console.log('  parity, mapping, palettes, contrast, and breakpoints: ok');
