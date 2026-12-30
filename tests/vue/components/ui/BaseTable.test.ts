import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseTable from '@/vue/components/ui/BaseTable.vue';
import { expectNoAxeViolations } from '@/test/axe';

interface Row {
  id: string;
  name: string;
  count: number;
}
const columns = [
  { id: 'name', header: 'Name', sortable: true, cell: (row: Row) => row.name },
  {
    id: 'count',
    header: 'Count',
    align: 'end' as const,
    cell: (row: Row, index: number) => `${row.count}-${index}`,
  },
];
const rows: Row[] = [{ id: 'a', name: 'Aurora', count: 2 }];

describe('Vue BaseTable', () => {
  it('renders rows, aligns cells, and emits sort changes', async () => {
    const wrapper = mount(BaseTable as any, {
      props: {
        caption: 'Projects',
        columns,
        rows,
        getRowKey: (row: Row) => row.id,
        emptyMessage: 'No projects yet.',
        sort: { columnId: 'name', direction: 'ascending' as const },
      },
    });
    expect(wrapper.get('[role="region"]').attributes('aria-label')).toBe('Projects');
    expect(wrapper.get('table').text()).toContain('Aurora');
    expect(wrapper.get('tbody tr').text()).toContain('2-0');
    expect(wrapper.get('th').attributes('aria-sort')).toBe('ascending');
    await expectNoAxeViolations(wrapper.element);

    await wrapper.get('button').trigger('click');
    expect(wrapper.emitted('sortChange')?.[0]).toEqual([
      { columnId: 'name', direction: 'descending' },
    ]);

    await wrapper.setProps({ sort: { columnId: 'name', direction: 'descending' } });
    await wrapper.get('button').trigger('click');
    expect(wrapper.emitted('sortChange')?.[1]).toEqual([
      { columnId: 'name', direction: 'ascending' },
    ]);
  });

  it('renders empty state, loading skeletons, and non-sortable headers', async () => {
    const wrapper = mount(BaseTable as any, {
      props: {
        caption: 'Projects',
        columns,
        rows: [],
        getRowKey: (row: Row) => row.id,
        emptyMessage: 'No projects yet.',
      },
    });
    expect(wrapper.text()).toContain('No projects yet.');
    await wrapper.get('th button').trigger('click');
    expect(wrapper.emitted('sortChange')).toHaveLength(1);
    expect(wrapper.findAll('th')[0].attributes('aria-sort')).toBe('none');

    await wrapper.setProps({ loading: true, loadingLabel: 'Loading projects' });
    expect(wrapper.get('[role="status"]').text()).toContain('Loading projects');
    expect(wrapper.get('table').attributes('aria-busy')).toBe('true');
    expect(wrapper.findAll('tbody tr')).toHaveLength(3);

    await wrapper.setProps({ rows, loading: true, loadingLabel: undefined });
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
  });
});
