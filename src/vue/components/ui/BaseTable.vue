<script setup lang="ts" generic="T">
import { defineComponent, h, type PropType, type VNodeChild } from 'vue';
import { cn } from '@/lib/cn';
import BaseButton from './BaseButton.vue';
import BaseIcon from './BaseIcon.vue';
import BaseLoader from './BaseLoader.vue';
import BaseSkeleton from './BaseSkeleton.vue';

interface TableColumn<R> {
  id: string;
  header: string;
  cell: (row: R, rowIndex: number) => VNodeChild | string | number;
  align?: 'start' | 'center' | 'end';
  sortable?: boolean;
}
interface TableSort {
  columnId: string;
  direction: 'ascending' | 'descending';
}

const props = withDefaults(
  defineProps<{
    columns: readonly TableColumn<T>[];
    rows: readonly T[];
    getRowKey: (row: T, index: number) => string;
    caption: string;
    emptyMessage: string;
    sort?: TableSort | null;
    loading?: boolean;
    loadingLabel?: string;
  }>(),
  { loading: false },
);

const emit = defineEmits<{ sortChange: [sort: TableSort] }>();

const CellView = defineComponent({
  props: {
    cell: {
      type: Function as PropType<(row: T, rowIndex: number) => VNodeChild | string | number>,
      required: true,
    },
    row: { type: null as unknown as PropType<T>, required: true },
    rowIndex: { type: Number, required: true },
  },
  setup(cellProps) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return () => h('span', [cellProps.cell(cellProps.row, cellProps.rowIndex) as any]);
  },
});

const ALIGN = { start: 'text-left', center: 'text-center', end: 'text-right' } as const;
const JUSTIFY = { start: 'justify-start', center: 'justify-center', end: 'justify-end' } as const;

function handleSort(column: TableColumn<T>) {
  if (!column.sortable) return;
  const current = props.sort?.columnId === column.id ? props.sort.direction : undefined;
  emit('sortChange', {
    columnId: column.id,
    direction: current === 'ascending' ? 'descending' : 'ascending',
  });
}

function skeletonRowCount(): number {
  return props.rows.length > 0 ? props.rows.length : 3;
}
</script>

<template>
  <div
    role="region"
    tabindex="0"
    :aria-label="caption"
    :class="
      cn(
        'w-full min-w-0 max-w-full overflow-x-auto rounded-xl border border-border bg-surface',
        'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
      )
    "
  >
    <BaseLoader v-if="loading && loadingLabel" :label="loadingLabel" size="small" class="m-3" />
    <table
      :aria-busy="loading ? 'true' : undefined"
      class="w-full border-collapse text-left text-sm"
    >
      <caption class="px-4 pb-2 pt-3 text-left text-sm text-muted-foreground">
        {{
          caption
        }}
      </caption>
      <thead class="border-y border-border bg-surface-muted">
        <tr>
          <th
            v-for="column in columns"
            :key="column.id"
            scope="col"
            :aria-sort="
              column.sortable ? (sort?.columnId === column.id ? sort.direction : 'none') : undefined
            "
            :class="
              cn(
                ALIGN[column.align ?? 'start'],
                'px-3 py-2.5 text-sm font-medium text-foreground sm:px-4',
              )
            "
          >
            <div
              v-if="column.sortable"
              :class="cn('flex min-w-0', JUSTIFY[column.align ?? 'start'])"
            >
              <BaseButton
                type="button"
                variant="ghost"
                size="sm"
                class="-mx-2 max-w-full whitespace-normal"
                @click="handleSort(column)"
              >
                <span class="whitespace-normal break-words">{{ column.header }}</span>
                <BaseIcon
                  v-if="sort?.columnId === column.id"
                  name="ChevronDown"
                  size="sm"
                  :class="
                    cn(
                      'transition-transform motion-reduce:transition-none',
                      sort.direction === 'ascending' && 'rotate-180',
                    )
                  "
                />
              </BaseButton>
            </div>
            <span v-else class="whitespace-normal break-words">{{ column.header }}</span>
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-border">
        <template v-if="loading">
          <tr v-for="rowIndex in skeletonRowCount()" :key="`skeleton-${rowIndex}`">
            <td v-for="column in columns" :key="column.id" class="px-3 py-3 sm:px-4">
              <BaseSkeleton variant="text" size="md" mode="block" class="w-full" />
            </td>
          </tr>
        </template>
        <tr v-else-if="rows.length === 0">
          <td
            :colspan="Math.max(columns.length, 1)"
            class="px-4 py-8 text-center text-sm text-muted-foreground"
          >
            {{ emptyMessage }}
          </td>
        </tr>
        <tr v-for="(row, rowIndex) in rows" v-else :key="getRowKey(row, rowIndex)">
          <td
            v-for="column in columns"
            :key="column.id"
            :class="
              cn(
                ALIGN[column.align ?? 'start'],
                'px-3 py-3 align-top text-sm text-foreground sm:px-4',
              )
            "
          >
            <CellView :cell="column.cell" :row="row" :row-index="rowIndex" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
