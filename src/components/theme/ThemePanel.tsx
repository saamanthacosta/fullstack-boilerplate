import { BaseBadge, BaseIcon, BaseRadioGroup, BaseTypography } from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  PALETTE_FAMILIES,
  getPaletteFamily,
  getPaletteVariant,
  palettesForFamily,
} from '@/lib/palettes';
import { useTheme, type Theme } from '@/providers/ThemeProvider';

const MODE_OPTIONS: ReadonlyArray<{ value: Theme; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

/**
 * Full appearance picker: color mode (light / dark / system) plus every color
 * palette grouped by family (Blue, Green, Red, Yellow, Orange, Pink, Purple,
 * Black / Grey) and type (Soft, Classic, Bold).
 *
 * Each palette tile carries its own `data-palette` attribute, so the chips and
 * selected border preview that palette's light or dark tokens live — without
 * any hardcoded colors. Use this panel in a settings page, or embed the
 * `ThemeControls` menus in a header.
 */
export function ThemePanel({ className }: { className?: string }) {
  const { theme, setTheme, palette, setPalette, paletteDefinition } = useTheme();
  const currentFamily = getPaletteFamily(paletteDefinition.family);
  const currentVariant = getPaletteVariant(paletteDefinition.variant);
  const modeLabel = theme === 'system' ? 'System' : theme === 'dark' ? 'Dark' : 'Light';

  return (
    <div className={cn('space-y-7', className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <BaseRadioGroup
          label="Color mode"
          options={MODE_OPTIONS}
          value={theme}
          onValueChange={(value) => setTheme(value as Theme)}
          orientation="horizontal"
          hint="Mode and color palette are independent — every palette works in light and dark."
          containerClassName="max-w-xl"
        />
        <BaseBadge tone="primary" className="self-start whitespace-nowrap">
          {paletteDefinition.name} · {currentVariant.label} · {modeLabel}
        </BaseBadge>
      </div>

      <div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-2xl">
            <BaseTypography variant="heading" level={3} className="text-lg">
              Color themes
            </BaseTypography>
            <BaseTypography variant="caption" className="mt-1">
              8 color families × 3 types — Soft, Classic, and Bold — available in both light and
              dark mode. Swatches below preview each palette live in the current mode.
            </BaseTypography>
          </div>
          <BaseBadge tone="neutral" className="whitespace-nowrap">
            {currentFamily.label} / {paletteDefinition.name}
          </BaseBadge>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {PALETTE_FAMILIES.map((family) => (
            <section
              key={family.id}
              aria-labelledby={`palette-family-${family.id}`}
              className="min-w-0 rounded-xl border border-border bg-background p-4"
            >
              <h3
                id={`palette-family-${family.id}`}
                className="text-sm font-semibold leading-tight text-foreground"
              >
                {family.label}
              </h3>
              <p className="mt-1 text-xs leading-normal text-muted-foreground">
                {family.description}
              </p>

              <div className="mt-3 space-y-2">
                {palettesForFamily(family.id).map((option) => {
                  const variant = getPaletteVariant(option.variant);
                  const selected = palette === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      data-palette={option.id}
                      aria-pressed={selected}
                      title={option.description}
                      onClick={() => setPalette(option.id)}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-lg border-2 bg-surface px-2.5 py-2 text-left',
                        'transition-[border-color,background-color,transform] duration-150 motion-reduce:transition-none active:scale-[0.98]',
                        'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                        selected
                          ? 'border-primary shadow-sm'
                          : 'border-border hover:border-primary hover:bg-accent',
                      )}
                    >
                      <span aria-hidden="true" className="flex shrink-0 items-center gap-1">
                        <span className="size-4 rounded-full bg-primary shadow-[0_0_0_1px_var(--image-outline)]" />
                        <span className="size-4 rounded-full border border-border bg-secondary" />
                        <span className="size-4 rounded-full border border-border bg-accent" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium leading-tight text-foreground">
                          {option.name}
                        </span>
                        <span className="mt-0.5 block text-xs leading-tight text-muted-foreground">
                          {variant.label}
                        </span>
                      </span>
                      {selected ? (
                        <BaseIcon
                          name="Check"
                          size="sm"
                          strokeWidth={3}
                          className="shrink-0 text-primary"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
