import { ThemePanel } from '@/components/theme';
import { BaseBadge, BaseCard, BaseTypography } from '@/components/ui';
import {
  BREAKPOINT_ORDER,
  BREAKPOINTS,
  isBreakpointAtLeast,
  type BreakpointName,
} from '@/lib/breakpoints';
import { useBreakpoint } from '@/hooks/useMediaQuery';
import { ShowcaseSection } from './ShowcaseSection';

const SWATCHES: ReadonlyArray<{ token: string; className: string }> = [
  { token: 'background', className: 'bg-background' },
  { token: 'surface', className: 'bg-surface' },
  { token: 'surface-muted', className: 'bg-surface-muted' },
  { token: 'foreground', className: 'bg-foreground' },
  { token: 'primary', className: 'bg-primary' },
  { token: 'secondary', className: 'bg-secondary' },
  { token: 'accent', className: 'bg-accent' },
  { token: 'destructive', className: 'bg-destructive' },
  { token: 'success', className: 'bg-success' },
  { token: 'warning', className: 'bg-warning' },
  { token: 'info', className: 'bg-info' },
];

function breakpointFloor(name: BreakpointName): number {
  return name === 'base' ? 0 : BREAKPOINTS[name];
}

export function FoundationsSection() {
  const current = useBreakpoint();

  return (
    <ShowcaseSection
      id="foundations"
      index="01"
      eyebrow="Foundations"
      title="Type, color, and breakpoints that scale together"
      description="Every component reads from the same semantic tokens. Pick a color mode and one of 24 palettes below — every screen size, theme, and contrast pair follows."
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <BaseCard header={<BaseTypography variant="eyebrow">Typography scale</BaseTypography>}>
          <div className="space-y-6">
            <div>
              <BaseTypography variant="caption" className="mb-1 font-mono">
                display
              </BaseTypography>
              <BaseTypography variant="display" level={2}>
                Calm interfaces, built once.
              </BaseTypography>
            </div>
            <div>
              <BaseTypography variant="caption" className="mb-1 font-mono">
                title / h2
              </BaseTypography>
              <BaseTypography variant="title" level={2}>
                A consistent starting point
              </BaseTypography>
            </div>
            <div>
              <BaseTypography variant="caption" className="mb-1 font-mono">
                heading / h3
              </BaseTypography>
              <BaseTypography variant="heading" level={3}>
                Accessible by default
              </BaseTypography>
            </div>
            <div>
              <BaseTypography variant="caption" className="mb-1 font-mono">
                lead
              </BaseTypography>
              <BaseTypography variant="lead">
                A larger supporting paragraph for section intros and hero copy.
              </BaseTypography>
            </div>
            <div>
              <BaseTypography variant="caption" className="mb-1 font-mono">
                body
              </BaseTypography>
              <BaseTypography variant="body">
                Body copy uses a comfortable measure, relaxed line height, and balanced wrapping.
                Headings always pair a visual variant with a semantic level so the document outline
                stays correct.
              </BaseTypography>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <BaseTypography variant="eyebrow">Eyebrow label</BaseTypography>
              <BaseTypography variant="caption">Caption and helper text</BaseTypography>
            </div>
          </div>
        </BaseCard>

        <div className="space-y-6">
          <BaseCard
            header={<BaseTypography variant="eyebrow">Semantic color tokens</BaseTypography>}
          >
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {SWATCHES.map((swatch) => (
                <div key={swatch.token} className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`size-8 shrink-0 rounded-lg border border-border ${swatch.className}`}
                  />
                  <span className="min-w-0 truncate font-mono text-xs text-muted-foreground">
                    {swatch.token}
                  </span>
                </div>
              ))}
            </div>
            <BaseTypography variant="caption" className="mt-4">
              No raw hex in components. <code className="font-mono">npm run check:theme</code>{' '}
              verifies 1,800 contrast pairs across both modes and all 24 palettes.
            </BaseTypography>
          </BaseCard>

          <BaseCard header={<BaseTypography variant="eyebrow">Breakpoint tokens</BaseTypography>}>
            <ul className="space-y-1.5">
              {BREAKPOINT_ORDER.map((name) => {
                const active = current === name;
                return (
                  <li
                    key={name}
                    className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5"
                  >
                    <span className="flex items-center gap-2 font-mono text-xs">
                      <span
                        className={
                          active ? 'font-semibold text-foreground' : 'text-muted-foreground'
                        }
                      >
                        {name}
                      </span>
                      <span className="text-muted-foreground">{breakpointFloor(name)}px+</span>
                    </span>
                    {active ? <BaseBadge tone="primary">current</BaseBadge> : null}
                  </li>
                );
              })}
            </ul>
            <BaseTypography variant="caption" className="mt-4">
              Modal layout right now:{' '}
              <span className="font-medium text-foreground">
                {isBreakpointAtLeast(current, 'lg') ? 'desktop dialog' : 'mobile / tablet drawer'}
              </span>
              . Tailwind utilities and the TypeScript hook share the same values.
            </BaseTypography>
          </BaseCard>
        </div>
      </div>

      <BaseCard
        className="mt-6"
        header={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <BaseTypography variant="eyebrow">Appearance</BaseTypography>
            <BaseTypography variant="caption">
              Try a palette, then switch the mode above — each option has a tuned light and dark
              variant.
            </BaseTypography>
          </div>
        }
      >
        <ThemePanel />
      </BaseCard>
    </ShowcaseSection>
  );
}
