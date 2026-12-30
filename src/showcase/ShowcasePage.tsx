import { ThemeControls } from '@/components/theme';
import {
  BaseBadge,
  BaseButton,
  BaseCard,
  BaseContainer,
  BaseDropdown,
  BaseIcon,
  BaseInput,
  BaseLink,
  BaseSwitch,
  BaseTypography,
  type BaseDropdownEntry,
} from '@/components/ui';
import { useBreakpoint } from '@/hooks/useMediaQuery';
import { ControlsSection } from './ControlsSection';
import { DataSection } from './DataSection';
import { FoundationsSection } from './FoundationsSection';
import { OverlaysSection } from './OverlaysSection';
import { SurfacesSection } from './SurfacesSection';

const SECTIONS = [
  { id: 'foundations', label: 'Foundations' },
  { id: 'controls', label: 'Controls' },
  { id: 'surfaces', label: 'Surfaces' },
  { id: 'overlays', label: 'Overlays' },
  { id: 'data', label: 'Data' },
] as const;

function MobileSectionMenu() {
  const entries: BaseDropdownEntry[] = SECTIONS.map((section) => ({
    id: section.id,
    label: section.label,
    onSelect: () => {
      document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
  }));

  return (
    <BaseDropdown
      entries={entries}
      triggerLabel="Open section menu"
      triggerContent={<span className="hidden xs:inline">Sections</span>}
      triggerIcon="Menu"
      triggerVariant="outline"
      triggerClassName="lg:hidden"
      align="end"
    />
  );
}

export function ShowcasePage() {
  const breakpoint = useBreakpoint();

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-solid focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      >
        Skip to content
      </a>

      <div className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <BaseContainer className="flex h-16 items-center justify-between gap-3">
          <BaseLink href="#top" variant="standalone">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BaseIcon name="LayoutGrid" size="sm" />
            </span>
            <span>Boilerplate UI</span>
          </BaseLink>

          <nav aria-label="Page sections" className="hidden items-center gap-1 lg:flex">
            {SECTIONS.map((section) => (
              <BaseLink key={section.id} href={`#${section.id}`} variant="nav">
                {section.label}
              </BaseLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex">
              <BaseBadge tone="neutral" className="font-mono">
                {breakpoint}
              </BaseBadge>
            </span>
            <MobileSectionMenu />
            <ThemeControls />
          </div>
        </BaseContainer>
      </div>

      <div id="top">
        <section
          id="main-content"
          aria-labelledby="hero-title"
          className="relative isolate scroll-mt-20 overflow-hidden border-b border-border"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -right-20 -top-24 size-80 rounded-full bg-accent blur-3xl" />
            <div className="absolute -bottom-32 -left-24 size-72 rounded-full bg-secondary opacity-70 blur-3xl" />
          </div>

          <BaseContainer className="py-16 sm:py-20 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <BaseBadge tone="primary" dot>
                    Frontend starter
                  </BaseBadge>
                  <BaseBadge tone="neutral">React 19 · Tailwind v4 · Radix</BaseBadge>
                </div>

                <BaseTypography variant="display" level={1} id="hero-title" className="mt-5">
                  One UI foundation.
                  <br />
                  <span className="text-primary">Every new project.</span>
                </BaseTypography>

                <BaseTypography variant="lead" className="mt-5 max-w-xl">
                  Start every frontend from the same token system, 24 light/dark color themes,
                  responsive breakpoints, and accessible Base* primitives — then spend your time on
                  the product, not on rebuilding buttons and modals.
                </BaseTypography>

                <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
                  <BaseButton
                    size="lg"
                    leadingIcon="Sparkles"
                    onClick={() =>
                      document
                        .getElementById('foundations')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                  >
                    Explore the system
                  </BaseButton>
                  <BaseLink href="#overlays" variant="standalone" trailingIcon="ArrowRight">
                    See the responsive modal
                  </BaseLink>
                </div>

                <div className="mt-8 flex flex-wrap gap-2">
                  <BaseBadge>
                    <BaseIcon name="Contrast" size="xs" />
                    WCAG AA checked
                  </BaseBadge>
                  <BaseBadge>
                    <BaseIcon name="MonitorSmartphone" size="xs" />
                    Mobile-first breakpoints
                  </BaseBadge>
                  <BaseBadge>
                    <BaseIcon name="Palette" size="xs" />
                    24 color themes · light + dark
                  </BaseBadge>
                  <BaseBadge>
                    <BaseIcon name="Accessibility" size="xs" />
                    Keyboard + axe tested
                  </BaseBadge>
                </div>
              </div>

              <BaseCard
                className="shadow-xl ring-1 ring-border"
                header={
                  <div className="flex items-center justify-between gap-3">
                    <BaseTypography variant="eyebrow">Live composition</BaseTypography>
                    <BaseBadge tone="success" dot>
                      Ready
                    </BaseBadge>
                  </div>
                }
                footer={
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <BaseTypography variant="caption">
                      Breakpoint: <span className="font-mono text-foreground">{breakpoint}</span>
                    </BaseTypography>
                    <BaseButton
                      size="sm"
                      trailingIcon="ArrowRight"
                      onClick={() =>
                        document
                          .getElementById('controls')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }
                    >
                      View controls
                    </BaseButton>
                  </div>
                }
              >
                <div className="space-y-4">
                  <BaseInput
                    label="Workspace name"
                    defaultValue="Aurora"
                    leadingIcon="Layers"
                    hint="A real BaseInput, not a mockup."
                  />
                  <BaseSwitch
                    label="Product updates"
                    description="Optional, once a month."
                    defaultChecked
                  />
                  <div className="flex flex-wrap gap-2">
                    <BaseBadge tone="primary">BaseButton</BaseBadge>
                    <BaseBadge tone="primary">BaseInput</BaseBadge>
                    <BaseBadge tone="primary">BaseSwitch</BaseBadge>
                    <BaseBadge tone="primary">BaseCard</BaseBadge>
                  </div>
                </div>
              </BaseCard>
            </div>
          </BaseContainer>
        </section>

        <FoundationsSection />
        <ControlsSection />
        <SurfacesSection />
        <OverlaysSection />
        <DataSection />
      </div>

      <footer className="py-10">
        <BaseContainer className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <BaseTypography variant="body" className="text-sm font-semibold">
              Frontend Boilerplate
            </BaseTypography>
            <BaseTypography variant="caption" className="mt-1">
              Copy this folder to start a new project. Run{' '}
              <code className="font-mono text-foreground">npm run check</code> before every commit.
            </BaseTypography>
          </div>
          <BaseLink href="#top" variant="standalone">
            Back to top
          </BaseLink>
        </BaseContainer>
      </footer>
    </div>
  );
}
