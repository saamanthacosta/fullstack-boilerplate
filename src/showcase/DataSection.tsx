import { useMemo, useState } from 'react';
import {
  BaseBadge,
  BaseCard,
  BaseSwitch,
  BaseTable,
  BaseTypography,
  type BaseBadgeTone,
  type BaseTableColumn,
  type BaseTableSort,
} from '@/components/ui';
import { ShowcaseSection } from './ShowcaseSection';

interface ProjectRow {
  id: string;
  name: string;
  stack: string;
  status: string;
  tone: BaseBadgeTone;
  updated: string;
  updatedOrder: number;
}

const ROWS: readonly ProjectRow[] = [
  {
    id: 'aurora',
    name: 'Aurora',
    stack: 'React · Vite',
    status: 'Production',
    tone: 'success',
    updated: 'Dec 28',
    updatedOrder: 20261228,
  },
  {
    id: 'lumen',
    name: 'Lumen',
    stack: 'Next.js · Tailwind',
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

const COLUMNS: readonly BaseTableColumn<ProjectRow>[] = [
  {
    id: 'name',
    header: 'Project',
    sortable: true,
    cell: (row) => <span className="font-medium text-foreground">{row.name}</span>,
  },
  {
    id: 'stack',
    header: 'Stack',
    cell: (row) => <span className="text-muted-foreground">{row.stack}</span>,
  },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => (
      <BaseBadge tone={row.tone} dot>
        {row.status}
      </BaseBadge>
    ),
  },
  {
    id: 'updated',
    header: 'Updated',
    align: 'end',
    sortable: true,
    cell: (row) => <span className="tabular-nums text-muted-foreground">{row.updated}</span>,
  },
];

function sortRows(rows: readonly ProjectRow[], sort: BaseTableSort): ProjectRow[] {
  const direction = sort.direction === 'ascending' ? 1 : -1;
  return [...rows].sort((a, b) => {
    if (sort.columnId === 'name') return a.name.localeCompare(b.name) * direction;
    return (a.updatedOrder - b.updatedOrder) * direction;
  });
}

export function DataSection() {
  const [sort, setSort] = useState<BaseTableSort>({ columnId: 'name', direction: 'ascending' });
  const [loading, setLoading] = useState(false);
  const sortedRows = useMemo(() => sortRows(ROWS, sort), [sort]);

  return (
    <ShowcaseSection
      id="data"
      index="05"
      eyebrow="Data display"
      title="Tables that stay usable when the viewport shrinks"
      description="BaseTable is a typed generic: columns define headers, cells, alignment, and sortability. On narrow screens the wrapper becomes a keyboard-scrollable region instead of breaking the page."
    >
      <div className="space-y-4">
        <BaseCard>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <BaseTypography variant="eyebrow">BaseTable</BaseTypography>
              <BaseTypography variant="caption" className="mt-1">
                Select a sortable column heading to reorder rows. Toggle loading to see the skeleton
                and announced status.
              </BaseTypography>
            </div>
            <BaseSwitch
              label="Simulate loading"
              checked={loading}
              onCheckedChange={setLoading}
              containerClassName="w-full max-w-xs"
            />
          </div>
        </BaseCard>

        <BaseTable
          caption="Example projects rendered with BaseTable"
          columns={COLUMNS}
          rows={sortedRows}
          getRowKey={(row) => row.id}
          sort={sort}
          onSortChange={setSort}
          emptyMessage="No projects yet."
          {...(loading
            ? { loading: true as const, loadingLabel: 'Loading projects' }
            : { loading: false as const })}
        />
      </div>
    </ShowcaseSection>
  );
}
