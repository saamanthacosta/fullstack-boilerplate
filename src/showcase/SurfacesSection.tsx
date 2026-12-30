import {
  BaseAlert,
  BaseBadge,
  BaseButton,
  BaseCard,
  BaseImage,
  BaseLoader,
  BaseSeparator,
  BaseSkeleton,
  BaseTooltip,
  BaseTypography,
} from '@/components/ui';
import { ShowcaseSection } from './ShowcaseSection';

export function SurfacesSection() {
  return (
    <ShowcaseSection
      id="surfaces"
      index="03"
      eyebrow="Surfaces & feedback"
      title="Cards, media, and status that read clearly in both themes"
      description="Surfaces use semantic borders and tokens. Feedback always combines text, an icon, and color — never color alone."
    >
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <BaseCard
          as="article"
          className="overflow-hidden"
          header={
            <div className="flex items-center justify-between gap-3">
              <BaseTypography variant="eyebrow">Card + image</BaseTypography>
              <BaseBadge tone="primary">Template</BaseBadge>
            </div>
          }
          footer={
            <div className="flex flex-wrap items-center justify-between gap-3">
              <BaseTypography variant="caption">Ratio 16:9 · lazy loaded</BaseTypography>
              <BaseButton size="sm" trailingIcon="ArrowRight">
                Open
              </BaseButton>
            </div>
          }
        >
          <div className="space-y-4">
            <BaseImage
              src="/images/pattern.svg"
              alt="Abstract geometric composition in the boilerplate palette"
              ratio="video"
              rounded="lg"
            />
            <BaseTypography variant="body" className="text-muted-foreground">
              Cards compose header, body, and footer slots. They stay static — interactive cards use
              a real button or link as the single primary control.
            </BaseTypography>
            <div className="flex flex-wrap gap-2">
              <BaseBadge>Neutral</BaseBadge>
              <BaseBadge tone="primary" dot>
                Primary
              </BaseBadge>
              <BaseBadge tone="success" dot>
                Success
              </BaseBadge>
              <BaseBadge tone="warning" dot>
                Warning
              </BaseBadge>
              <BaseBadge tone="danger" dot>
                Danger
              </BaseBadge>
              <BaseBadge tone="info" dot>
                Info
              </BaseBadge>
            </div>
          </div>
        </BaseCard>

        <BaseCard header={<BaseTypography variant="eyebrow">Alerts</BaseTypography>}>
          <div className="space-y-3">
            <BaseAlert tone="info" title="Heads up">
              Info and success alerts use the polite status role.
            </BaseAlert>
            <BaseAlert tone="success" title="Saved">
              Your changes are now live on every environment.
            </BaseAlert>
            <BaseAlert tone="warning" title="Check your tokens">
              Warning and danger alerts use the assertive alert role.
            </BaseAlert>
            <BaseAlert tone="danger" title="Build failed">
              Fix the highlighted contrast pair, then run the checks again.
            </BaseAlert>
          </div>
        </BaseCard>

        <div className="space-y-6">
          <BaseCard header={<BaseTypography variant="eyebrow">Loading states</BaseTypography>}>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <BaseSkeleton variant="circle" size="md" />
                <div className="min-w-0 flex-1 space-y-2">
                  <BaseSkeleton variant="title" size="sm" />
                  <BaseSkeleton variant="text" size="sm" />
                </div>
              </div>
              <BaseSkeleton variant="rect" size="sm" />
              <BaseSeparator />
              <div className="flex flex-wrap items-center gap-4">
                <BaseLoader label="Loading projects" labelVisible />
                <BaseLoader label="Syncing workspace" size="small" />
              </div>
            </div>
          </BaseCard>

          <BaseCard header={<BaseTypography variant="eyebrow">Tooltip</BaseTypography>}>
            <div className="flex flex-wrap items-center gap-2">
              <BaseTooltip content="Copy project link">
                <BaseButton icon="Copy" aria-label="Copy project link" variant="outline" />
              </BaseTooltip>
              <BaseTooltip content="Duplicate project" side="bottom">
                <BaseButton icon="Layers" aria-label="Duplicate project" variant="outline" />
              </BaseTooltip>
              <BaseTooltip content="Open settings">
                <BaseButton icon="SlidersHorizontal" aria-label="Open settings" variant="outline" />
              </BaseTooltip>
            </div>
            <BaseTypography variant="caption" className="mt-4">
              Tooltips open on hover and keyboard focus, and close on Escape. The trigger keeps its
              own accessible name.
            </BaseTypography>
          </BaseCard>
        </div>
      </div>
    </ShowcaseSection>
  );
}
