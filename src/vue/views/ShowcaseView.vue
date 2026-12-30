<script setup lang="ts">
import { computed, ref } from 'vue';
import { ThemeControls, ThemePanel } from '../components/theme';
import {
  BaseAccordion,
  BaseAlert,
  BaseBadge,
  BaseButton,
  BaseCard,
  BaseCheckbox,
  BaseContainer,
  BaseDropdown,
  BaseForm,
  BaseIcon,
  BaseImage,
  BaseInput,
  BaseLink,
  BaseLoader,
  BaseModal,
  BaseRadioGroup,
  BaseSelect,
  BaseSeparator,
  BaseSkeleton,
  BaseSwitch,
  BaseTable,
  BaseTab,
  BaseTextarea,
  BaseTooltip,
  BaseTypography,
} from '../components/ui';

interface ProjectRow {
  id: string;
  name: string;
  stack: string;
  status: string;
  updated: string;
  updatedOrder: number;
  tone: 'success' | 'info' | 'neutral' | 'warning';
}

const modalOpen = ref(false);
const lastAction = ref('No action selected yet.');
const pinned = ref(true);
const sort = ref<{ columnId: string; direction: 'ascending' | 'descending' }>({
  columnId: 'name',
  direction: 'ascending',
});
const loading = ref(false);

const rows: readonly ProjectRow[] = [
  {
    id: 'aurora',
    name: 'Aurora',
    stack: 'Vue · Vite',
    status: 'Production',
    tone: 'success',
    updated: 'Dec 28',
    updatedOrder: 20261228,
  },
  {
    id: 'lumen',
    name: 'Lumen',
    stack: 'React · Vite',
    status: 'Beta',
    tone: 'info',
    updated: 'Dec 21',
    updatedOrder: 20261221,
  },
  {
    id: 'meridian',
    name: 'Meridian',
    stack: 'Vue · Vite',
    status: 'Draft',
    tone: 'neutral',
    updated: 'Dec 15',
    updatedOrder: 20261215,
  },
  {
    id: 'northstar',
    name: 'Northstar',
    stack: 'React · Vite',
    status: 'At risk',
    tone: 'warning',
    updated: 'Dec 09',
    updatedOrder: 20261209,
  },
];

const columns = [
  { id: 'name', header: 'Project', sortable: true, cell: (row: ProjectRow) => row.name },
  { id: 'stack', header: 'Stack', cell: (row: ProjectRow) => row.stack },
  { id: 'status', header: 'Status', cell: (row: ProjectRow) => row.status },
  {
    id: 'updated',
    header: 'Updated',
    align: 'end' as const,
    sortable: true,
    cell: (row: ProjectRow) => row.updated,
  },
];

const sortedRows = computed(() => {
  const direction = sort.value.direction === 'ascending' ? 1 : -1;
  return [...rows].sort((a, b) => {
    if (sort.value.columnId === 'name') return a.name.localeCompare(b.name) * direction;
    return (a.updatedOrder - b.updatedOrder) * direction;
  });
});

const dropdownEntries = computed(() => [
  {
    kind: 'group' as const,
    id: 'project',
    label: 'Project',
    items: [
      {
        id: 'open',
        label: 'Open project',
        icon: 'ExternalLink' as const,
        onSelect: (): void => {
          lastAction.value = 'Opened project';
        },
      },
      {
        id: 'duplicate',
        label: 'Duplicate project',
        icon: 'Copy' as const,
        onSelect: (): void => {
          lastAction.value = 'Duplicated project';
        },
      },
      {
        id: 'pin',
        label: 'Pin to sidebar',
        icon: 'Layers' as const,
        selected: pinned.value,
        onSelect: (): void => {
          pinned.value = !pinned.value;
          lastAction.value = pinned.value ? 'Pinned project' : 'Unpinned project';
        },
      },
      { id: 'archived', label: 'Archived projects', disabled: true },
    ],
  },
  { kind: 'separator' as const, id: 'separator' },
  {
    id: 'delete',
    label: 'Delete project',
    icon: 'Trash2' as const,
    destructive: true,
    onSelect: (): void => {
      lastAction.value = 'Delete requested';
    },
  },
]);

const tabs = [
  { value: 'overview', label: 'Overview', icon: 'Layers' as const, content: 'Overview panel' },
  {
    value: 'accessibility',
    label: 'Accessibility',
    icon: 'Accessibility' as const,
    content: 'Accessible by default',
  },
  {
    value: 'theming',
    label: 'Theming',
    icon: 'Palette' as const,
    content: '24 themes in light and dark',
  },
];

const accordionItems = [
  {
    id: 'breakpoints',
    trigger: 'How do breakpoints stay in sync?',
    content: 'Shared CSS and TypeScript tokens.',
  },
  { id: 'contrast', trigger: 'How is contrast protected?', content: 'Automated WCAG AA checks.' },
];

function onFormSubmit() {
  modalOpen.value = false;
  lastAction.value = 'Form submitted';
}
</script>

<template>
  <div class="min-h-dvh bg-background text-foreground">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
    >
      Skip to content
    </a>
    <div class="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <BaseContainer class="flex h-16 items-center justify-between gap-3">
        <BaseLink href="#top" variant="standalone">
          <BaseIcon name="LayoutGrid" size="sm" />
          <span>Boilerplate UI · Vue</span>
        </BaseLink>
        <ThemeControls />
      </BaseContainer>
    </div>

    <div id="top">
      <section
        id="main-content"
        aria-labelledby="vue-hero-title"
        class="border-b border-border py-16"
      >
        <BaseContainer>
          <BaseBadge tone="primary" dot>Vue 3 · Tailwind v4</BaseBadge>
          <BaseTypography variant="display" :level="1" id="vue-hero-title" class="mt-5">
            One UI foundation.<br />
            <span class="text-primary">Every Vue project.</span>
          </BaseTypography>
          <BaseTypography variant="lead" class="mt-5 max-w-xl">
            The same semantic tokens, 24 themes, accessible Base* primitives, and animations as the
            React starter.
          </BaseTypography>
          <div class="mt-8 flex flex-wrap gap-3">
            <BaseButton leading-icon="Plus" @click="modalOpen = true"
              >Open responsive modal</BaseButton
            >
            <BaseButton variant="outline" @click="loading = true">Show loading</BaseButton>
            <BaseLink href="#data" variant="standalone" trailing-icon="ArrowRight"
              >View table</BaseLink
            >
          </div>
        </BaseContainer>
      </section>

      <section
        id="controls"
        aria-labelledby="vue-controls-title"
        class="border-b border-border py-14"
      >
        <BaseContainer>
          <BaseTypography variant="title" :level="2" id="vue-controls-title">
            Controls with complete states
          </BaseTypography>
          <div class="mt-8 grid gap-6 lg:grid-cols-2">
            <BaseCard>
              <template #header
                ><BaseTypography variant="eyebrow">Form controls</BaseTypography></template
              >
              <div class="space-y-4">
                <BaseInput
                  label="Workspace name"
                  placeholder="Aurora"
                  hint="You can rename it later."
                />
                <BaseSelect
                  label="Framework"
                  placeholder="Choose a framework"
                  :options="[
                    { value: 'vue', label: 'Vue' },
                    { value: 'react', label: 'React' },
                  ]"
                  hint="Both starters are included."
                />
                <BaseTextarea label="Notes" placeholder="Optional notes" />
                <BaseCheckbox label="Remember this device" description="For 30 days." />
                <BaseSwitch label="Product updates" description="Once a month." />
                <BaseRadioGroup
                  label="Visibility"
                  :options="[
                    { value: 'private', label: 'Private' },
                    { value: 'team', label: 'Team' },
                  ]"
                  orientation="horizontal"
                  default-value="team"
                />
              </div>
            </BaseCard>

            <BaseCard>
              <template #header
                ><BaseTypography variant="eyebrow">Feedback & surfaces</BaseTypography></template
              >
              <div class="space-y-4">
                <BaseAlert tone="info" title="Heads up"
                  >Info alerts use a polite status role.</BaseAlert
                >
                <BaseAlert tone="danger" title="Build failed"
                  >Danger alerts use an alert role.</BaseAlert
                >
                <div class="flex flex-wrap gap-2">
                  <BaseBadge>Neutral</BaseBadge>
                  <BaseBadge tone="success" dot>Ready</BaseBadge>
                  <BaseBadge tone="warning" dot>Warning</BaseBadge>
                </div>
                <BaseImage
                  src="/images/pattern.svg"
                  alt="Abstract geometric composition in the boilerplate palette"
                  ratio="video"
                  rounded="lg"
                />
                <BaseSeparator />
                <div class="flex items-center gap-3">
                  <BaseSkeleton variant="circle" size="md" />
                  <BaseSkeleton variant="text" size="sm" class="flex-1" />
                </div>
                <BaseLoader v-if="loading" label="Loading projects" label-visible />
                <div class="flex gap-2">
                  <BaseTooltip content="Copy project link">
                    <BaseButton icon="Copy" aria-label="Copy project link" variant="outline" />
                  </BaseTooltip>
                  <BaseButton variant="secondary" @click="loading = false"
                    >Clear loading</BaseButton
                  >
                </div>
              </div>
            </BaseCard>
          </div>
        </BaseContainer>
      </section>

      <section
        id="overlays"
        aria-labelledby="vue-overlays-title"
        class="border-b border-border py-14"
      >
        <BaseContainer>
          <BaseTypography variant="title" :level="2" id="vue-overlays-title">
            Menus, tabs, accordions, and animated modals
          </BaseTypography>
          <div class="mt-8 grid gap-6 lg:grid-cols-2">
            <BaseCard>
              <template #header
                ><BaseTypography variant="eyebrow">Dropdown</BaseTypography></template
              >
              <div class="flex flex-wrap items-center gap-3">
                <BaseDropdown
                  :entries="dropdownEntries"
                  trigger-label="Project actions"
                  trigger-icon="SlidersHorizontal"
                  trigger-variant="outline"
                />
                <BaseTypography variant="caption" role="status" aria-live="polite">
                  {{ lastAction }}
                </BaseTypography>
              </div>
            </BaseCard>
            <BaseCard>
              <template #header><BaseTypography variant="eyebrow">Tabs</BaseTypography></template>
              <BaseTab :tabs="tabs" aria-label="Vue component details" />
            </BaseCard>
            <BaseCard class="lg:col-span-2">
              <template #header
                ><BaseTypography variant="eyebrow">Accordion</BaseTypography></template
              >
              <BaseAccordion type="single" collapsible :items="accordionItems" />
            </BaseCard>
          </div>
        </BaseContainer>
      </section>

      <section id="data" aria-labelledby="vue-data-title" class="border-b border-border py-14">
        <BaseContainer>
          <BaseTypography variant="title" :level="2" id="vue-data-title">
            Accessible data table
          </BaseTypography>
          <div class="mt-6 space-y-4">
            <BaseSwitch v-model="loading" label="Simulate loading" />
            <BaseTable
              caption="Example Vue projects"
              :columns="columns"
              :rows="sortedRows"
              :get-row-key="(row: ProjectRow) => row.id"
              :sort="sort"
              empty-message="No projects yet."
              :loading="loading"
              loading-label="Loading projects"
              @sort-change="sort = $event"
            />
          </div>
        </BaseContainer>
      </section>

      <section id="themes" aria-labelledby="vue-themes-title" class="py-14">
        <BaseContainer>
          <BaseTypography variant="title" :level="2" id="vue-themes-title">
            Color modes and 24 themes
          </BaseTypography>
          <div class="mt-6">
            <ThemePanel />
          </div>
        </BaseContainer>
      </section>
    </div>

    <footer class="py-10">
      <BaseContainer>
        <BaseTypography variant="caption">Frontend Boilerplate · Vue starter</BaseTypography>
      </BaseContainer>
    </footer>

    <BaseModal
      :open="modalOpen"
      title="Create a new project"
      description="This single component animates like the React modal."
      close-label="Close create project dialog"
      @update:open="modalOpen = $event"
    >
      <div class="space-y-4">
        <BaseInput label="Project name" placeholder="Aurora" leading-icon="Layers" />
        <BaseSwitch label="Include demo showcase" default-checked />
        <BaseForm
          error-summary-title="Fix the following fields"
          submit-label="Create project"
          @submit="onFormSubmit"
        />
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="modalOpen = false">Cancel</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
