import { createElement, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseTable, type BaseTableColumn } from '@/components/ui/BaseTable';
import { expectNoAxeViolations } from '@/test/axe';

const h = createElement as (...args: any[]) => any;
type Row = { id: string; name: string; count: number };
const columns: BaseTableColumn<Row>[] = [
  {
    id: 'name',
    header: 'Name',
    sortable: true,
    cell: (row) => row.name,
    className: 'name-cell',
  },
  {
    id: 'count',
    header: 'Count',
    align: 'end',
    cell: (row) => String(row.count),
  },
];

describe('BaseTable', () => {
  it('sorts, aligns cells, and forwards refs', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    const onSortChange = vi.fn();
    render(
      h(BaseTable, {
        ref,
        caption: 'Projects',
        columns,
        rows: [{ id: 'a', name: 'Aurora', count: 2 }],
        getRowKey: (row: Row) => row.id,
        emptyMessage: 'No projects yet.',
        sort: { columnId: 'name', direction: 'ascending' },
        onSortChange,
        className: 'table-wrap',
      }),
    );
    expect(ref.current).toBe(screen.getByRole('region', { name: 'Projects' }));
    expect(screen.getByRole('table', { name: 'Projects' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    expect(screen.getByText('2')).toHaveClass('text-right');
    expect(screen.getByRole('columnheader', { name: 'Count' })).not.toHaveAttribute('aria-sort');
    await user.click(screen.getByRole('button', { name: 'Name' }));
    expect(onSortChange).toHaveBeenCalledWith({ columnId: 'name', direction: 'descending' });
  });

  it('renders descending sort icon, empty state, and loading skeletons', () => {
    const { rerender } = render(
      h(BaseTable, {
        caption: 'Projects',
        columns,
        rows: [{ id: 'a', name: 'Aurora', count: 2 }],
        getRowKey: (row: Row) => row.id,
        emptyMessage: 'No projects yet.',
        sort: { columnId: 'name', direction: 'descending' },
        onSortChange: vi.fn(),
      }),
    );
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'descending',
    );

    rerender(
      h(BaseTable, {
        caption: 'Projects',
        columns,
        rows: [],
        getRowKey: (row: Row) => row.id,
        emptyMessage: 'No projects yet.',
      }),
    );
    expect(screen.getByText('No projects yet.')).toBeInTheDocument();

    rerender(
      h(BaseTable, {
        caption: 'Projects',
        columns,
        rows: [],
        getRowKey: (row: Row) => row.id,
        emptyMessage: 'No projects yet.',
        loading: true,
        loadingLabel: 'Loading projects',
      }),
    );
    expect(screen.getByRole('status')).toHaveTextContent('Loading projects');
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    expect(document.querySelectorAll('tbody tr')).toHaveLength(3);
  });

  it('has no axe violations', async () => {
    const { container } = render(
      h(BaseTable, {
        caption: 'Projects',
        columns,
        rows: [{ id: 'a', name: 'Aurora', count: 2 }],
        getRowKey: (row: Row) => row.id,
        emptyMessage: 'No projects yet.',
      }),
    );
    await expectNoAxeViolations(container);
  });
});
