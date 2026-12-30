import { BaseDropdown, type BaseDropdownEntry, type IconName } from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  PALETTE_FAMILIES,
  getPaletteFamily,
  getPaletteVariant,
  palettesForFamily,
  type PaletteId,
} from '@/lib/palettes';
import { useTheme, type Theme } from '@/providers/ThemeProvider';

const MODE_ICONS: Record<Theme, IconName> = {
  light: 'Sun',
  dark: 'Moon',
  system: 'Monitor',
};

const MODE_OPTIONS: ReadonlyArray<{ value: Theme; label: string; icon: IconName }> = [
  { value: 'light', label: 'Light', icon: 'Sun' },
  { value: 'dark', label: 'Dark', icon: 'Moon' },
  { value: 'system', label: 'System', icon: 'Monitor' },
];

function modeEntries(theme: Theme, setTheme: (theme: Theme) => void): BaseDropdownEntry[] {
  return [
    {
      kind: 'group',
      id: 'color-mode',
      label: 'Mode',
      items: MODE_OPTIONS.map((option) => ({
        id: `mode-${option.value}`,
        label: option.label,
        icon: option.icon,
        selected: theme === option.value,
        onSelect: () => setTheme(option.value),
      })),
    },
  ];
}

function paletteEntries(
  current: PaletteId,
  setPalette: (palette: PaletteId) => void,
): BaseDropdownEntry[] {
  return PALETTE_FAMILIES.map((family) => ({
    kind: 'group',
    id: `palette-family-${family.id}`,
    label: family.label,
    items: palettesForFamily(family.id).map((palette) => ({
      id: palette.id,
      label: `${palette.name} — ${getPaletteVariant(palette.variant).label}`,
      selected: palette.id === current,
      onSelect: () => setPalette(palette.id),
    })),
  }));
}

export function ColorModeMenu() {
  const { theme, setTheme } = useTheme();
  return (
    <BaseDropdown
      entries={modeEntries(theme, setTheme)}
      triggerLabel={`Color mode: ${theme}`}
      triggerContent={<span className="capitalize">{theme}</span>}
      triggerIcon={MODE_ICONS[theme]}
      triggerVariant="outline"
      align="end"
    />
  );
}

export function ColorPaletteMenu() {
  const { palette, setPalette, paletteDefinition } = useTheme();
  const family = getPaletteFamily(paletteDefinition.family);
  const variant = getPaletteVariant(paletteDefinition.variant);
  return (
    <BaseDropdown
      entries={paletteEntries(palette, setPalette)}
      triggerLabel={`Color palette: ${paletteDefinition.name} (${family.label}, ${variant.label})`}
      triggerContent={paletteDefinition.name}
      triggerIcon="Palette"
      triggerVariant="outline"
      align="end"
    />
  );
}

function CombinedThemeMenu() {
  const { theme, setTheme, palette, setPalette, paletteDefinition } = useTheme();
  return (
    <BaseDropdown
      entries={[
        ...modeEntries(theme, setTheme),
        { kind: 'separator', id: 'mode-palette-separator' },
        ...paletteEntries(palette, setPalette),
      ]}
      triggerLabel={`Theme: ${paletteDefinition.name}, ${theme} mode`}
      triggerContent="Theme"
      triggerIcon="Palette"
      triggerVariant="outline"
      align="end"
    />
  );
}

/**
 * Reusable appearance controls: color mode (light / dark / system) and color
 * palette (8 families × 3 types). At `md+` it renders two compact menus
 * (palette + mode); below `md` it renders one "Theme" menu containing both so
 * the header stays uncluttered on phones.
 */
export function ThemeControls({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="hidden items-center gap-2 md:flex">
        <ColorPaletteMenu />
        <ColorModeMenu />
      </div>
      <div className="md:hidden">
        <CombinedThemeMenu />
      </div>
    </div>
  );
}
