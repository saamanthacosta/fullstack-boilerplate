import { useState } from 'react';
import {
  BaseAccordion,
  BaseBadge,
  BaseButton,
  BaseCard,
  BaseDropdown,
  BaseInput,
  BaseModal,
  BaseSelect,
  BaseSwitch,
  BaseTab,
  BaseTypography,
  type BaseDropdownEntry,
} from '@/components/ui';
import { isBreakpointAtLeast } from '@/lib/breakpoints';
import { useBreakpoint } from '@/hooks/useMediaQuery';
import { ShowcaseSection } from './ShowcaseSection';

const TAB_ITEMS = [
  {
    value: 'overview',
    label: 'Overview',
    icon: 'Layers' as const,
    content: (
      <div className="space-y-2">
        <p className="font-medium text-foreground">One primitive, three responsive behaviors</p>
        <p className="text-muted-foreground">
          Below the lg breakpoint BaseModal becomes a full-height drawer; at lg and up it becomes a
          centered dialog. Radix handles focus trapping, Escape, and focus restore in both modes.
        </p>
      </div>
    ),
  },
  {
    value: 'accessibility',
    label: 'Accessibility',
    icon: 'Accessibility' as const,
    content: (
      <div className="space-y-2">
        <p className="font-medium text-foreground">Semantics come from the primitive</p>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          <li>Tabs expose tablist, tab, and tabpanel roles with arrow-key navigation.</li>
          <li>Dialogs expose an accessible name from the required title.</li>
          <li>Menus support typeahead, arrow keys, Escape, and Tab-to-next-control.</li>
        </ul>
      </div>
    ),
  },
  {
    value: 'theming',
    label: 'Theming',
    icon: 'Palette' as const,
    content: (
      <div className="space-y-2">
        <p className="font-medium text-foreground">Tokens switch at runtime</p>
        <p className="text-muted-foreground">
          Use the theme menu in the header to switch between light, dark, and system. Every
          primitive updates through CSS custom properties without component changes.
        </p>
      </div>
    ),
  },
];

const ACCORDION_ITEMS = [
  {
    id: 'breakpoints',
    trigger: 'How do breakpoints stay in sync?',
    content:
      'Breakpoints live in two places: --breakpoint-* tokens in src/styles/theme.css and BREAKPOINTS in src/lib/breakpoints.ts. npm run check:theme fails if the two drift apart.',
  },
  {
    id: 'contrast',
    trigger: 'What stops a project from drifting off-palette?',
    content:
      'Components use semantic utilities only. npm run check:patterns rejects hardcoded hex colors, Tailwind palette classes, and direct lucide-react imports outside the icon registry.',
  },
  {
    id: 'extending',
    trigger: 'How do I add a new base component?',
    content:
      'Create BaseName.tsx in src/components/ui, export it from index.ts, and add focused tests under __tests__. If it needs a new icon, register it in icons.ts first.',
  },
];

export function OverlaysSection() {
  const [modalOpen, setModalOpen] = useState(false);
  const [lastAction, setLastAction] = useState('No action selected yet.');
  const [pinned, setPinned] = useState(true);
  const breakpoint = useBreakpoint();
  const desktopModal = isBreakpointAtLeast(breakpoint, 'lg');

  const dropdownEntries: BaseDropdownEntry[] = [
    {
      kind: 'group',
      id: 'project',
      label: 'Project',
      items: [
        {
          id: 'open',
          label: 'Open project',
          icon: 'ExternalLink',
          onSelect: () => setLastAction('Opened project'),
        },
        {
          id: 'duplicate',
          label: 'Duplicate project',
          icon: 'Copy',
          onSelect: () => setLastAction('Duplicated project'),
        },
        {
          id: 'pin',
          label: 'Pin to sidebar',
          icon: 'Layers',
          selected: pinned,
          onSelect: () => {
            setPinned((value) => !value);
            setLastAction(pinned ? 'Unpinned project' : 'Pinned project');
          },
        },
        {
          id: 'archived',
          label: 'Archived projects',
          icon: 'Layers',
          disabled: true,
        },
      ],
    },
    { kind: 'separator', id: 'separator' },
    {
      id: 'delete',
      label: 'Delete project',
      icon: 'Trash2',
      destructive: true,
      onSelect: () => setLastAction('Delete requested'),
    },
  ];

  return (
    <ShowcaseSection
      id="overlays"
      index="04"
      eyebrow="Overlays & navigation"
      title="One modal for every viewport, menus and disclosures that behave"
      description="Overlays never reimplement focus management. The modal is a drawer on mobile and tablet, a dialog on desktop; menus, tabs, and accordions come from accessible Radix primitives."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <BaseCard
          header={
            <div className="flex flex-wrap items-center justify-between gap-2">
              <BaseTypography variant="eyebrow">Responsive modal</BaseTypography>
              <BaseBadge tone={desktopModal ? 'primary' : 'info'}>
                {desktopModal ? 'Desktop dialog' : 'Mobile / tablet drawer'}
              </BaseBadge>
            </div>
          }
        >
          <div className="space-y-4">
            <BaseTypography variant="body" className="text-muted-foreground">
              Resize the viewport below or above{' '}
              <code className="font-mono text-foreground">lg</code> (1024px). Below it, the modal
              slides in as a full-height drawer from the right; at lg and up it centers as a dialog
              with a bounded height.
            </BaseTypography>
            <div className="flex flex-wrap gap-2">
              <BaseButton leadingIcon="Plus" onClick={() => setModalOpen(true)}>
                Open responsive modal
              </BaseButton>
              <BaseButton variant="outline" onClick={() => setModalOpen(true)}>
                Try the form inside
              </BaseButton>
            </div>
          </div>
        </BaseCard>

        <BaseCard header={<BaseTypography variant="eyebrow">Dropdown menu</BaseTypography>}>
          <div className="flex flex-wrap items-center gap-3">
            <BaseDropdown
              entries={dropdownEntries}
              triggerLabel="Project actions"
              triggerIcon="SlidersHorizontal"
              triggerVariant="outline"
              align="start"
            />
            <BaseTypography variant="caption" role="status" aria-live="polite">
              {lastAction}
            </BaseTypography>
          </div>
          <BaseTypography variant="caption" className="mt-4 block">
            The pinned entry exposes checkbox semantics with a check icon and selected styling.
            Disabled and destructive items remain keyboard-discoverable.
          </BaseTypography>
        </BaseCard>

        <BaseCard
          className="lg:col-span-2"
          header={<BaseTypography variant="eyebrow">Tabs</BaseTypography>}
        >
          <BaseTab tabs={TAB_ITEMS} aria-label="Component behavior details" />
        </BaseCard>

        <BaseCard
          className="lg:col-span-2"
          header={<BaseTypography variant="eyebrow">Accordion</BaseTypography>}
        >
          <BaseAccordion
            type="single"
            collapsible
            defaultValue="breakpoints"
            items={ACCORDION_ITEMS}
          />
        </BaseCard>
      </div>

      <BaseModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Create a new project"
        description="This single component is a drawer on mobile and tablet and a centered dialog on desktop."
        closeLabel="Close create project dialog"
        footer={
          <>
            <BaseButton
              variant="ghost"
              className="w-full sm:w-auto"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </BaseButton>
            <BaseButton className="w-full sm:w-auto" onClick={() => setModalOpen(false)}>
              Create project
            </BaseButton>
          </>
        }
      >
        <div className="space-y-4">
          <BaseInput
            label="Project name"
            placeholder="Aurora"
            leadingIcon="Layers"
            hint="You can rename it later."
          />
          <BaseSelect
            label="Template"
            placeholder="Choose a template"
            defaultValue="app"
            options={[
              { value: 'app', label: 'Web app' },
              { value: 'docs', label: 'Documentation site' },
              { value: 'dashboard', label: 'Dashboard' },
            ]}
          />
          <BaseSwitch
            label="Include demo showcase"
            description="Helpful while exploring the component library."
            defaultChecked
          />
        </div>
      </BaseModal>
    </ShowcaseSection>
  );
}
