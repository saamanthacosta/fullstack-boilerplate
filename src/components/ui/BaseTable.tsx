import { forwardRef, type ForwardedRef, type ReactElement, type ReactNode, type Ref } from 'react';
import { cn } from '@/lib/cn';
import { BaseButton } from './BaseButton';
import { BaseIcon } from './BaseIcon';
import { BaseLoader } from './BaseLoader';
import { BaseSkeleton } from './BaseSkeleton';

export type BaseTableSortDirection = 'ascending' | 'descending';
export type BaseTableAlign = 'start' | 'center' | 'end';

export interface BaseTableSort {
  columnId: string;
  direction: BaseTableSortDirection;
}

export type BaseTableColumn<T> = {
  id: string;
  /** Column header text. */
  header: string;
  cell: (row: T, rowIndex: number) => ReactNode;
  align?: BaseTableAlign;
  /** When true (and onSortChange is provided), renders a sort button in the header. */
  sortable?: boolean;
  className?: string;
};

type BaseTableCommonProps<T> = {
  columns: readonly BaseTableColumn<T>[];
  rows: readonly T[];
  getRowKey: (row: T, index: number) => string;
  /** Table caption; also names the keyboard-scrollable region. */
  caption: string;
  /** Empty-state message rendered in a single spanning cell. */
  emptyMessage: string;
  sort?: BaseTableSort | null;
  onSortChange?: (next: BaseTableSort) => void;
  className?: string;
  tableClassName?: string;
};

type BaseTableLoadingProps =
  | { loading?: false; loadingLabel?: undefined }
  | {
      loading: true;
      /** Required caller-localized loading status announced via BaseLoader. */
      loadingLabel: string;
    };

export type BaseTableProps<T> = BaseTableCommonProps<T> & BaseTableLoadingProps;

const ALIGN_CLASSES: Record<BaseTableAlign, string> = {
  start: 'text-left',
  center: 'text-center',
  end: 'text-right',
};

const JUSTIFY_CLASSES: Record<BaseTableAlign, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
};

function BaseTableComponent<T>(
  {
    columns,
    rows,
    getRowKey,
    caption,
    emptyMessage,
    sort,
    onSortChange,
    loading = false,
    loadingLabel,
    className,
    tableClassName,
  }: BaseTableProps<T>,
  ref: ForwardedRef<HTMLDivElement>,
): ReactElement {
  const isLoading = loading === true;
  const skeletonRowCount = rows.length > 0 ? rows.length : 3;

  const handleSort = (column: BaseTableColumn<T>) => {
    if (!column.sortable || !onSortChange) return;
    const current = sort?.columnId === column.id ? sort.direction : undefined;
    onSortChange({
      columnId: column.id,
      direction: current === 'ascending' ? 'descending' : 'ascending',
    });
  };

  return (
    <div
      ref={ref}
      role="region"
      // The scroll container must be keyboard-focusable so arrow keys can scroll wide tables.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={caption}
      className={cn(
        'w-full min-w-0 max-w-full overflow-x-auto rounded-xl border border-border bg-surface',
        'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        className,
      )}
    >
      {isLoading && loadingLabel ? (
        <BaseLoader label={loadingLabel} size="small" className="m-3" />
      ) : null}

      <table
        aria-busy={isLoading ? true : undefined}
        className={cn('w-full border-collapse text-left text-sm', tableClassName)}
      >
        <caption className="px-4 pb-2 pt-3 text-left text-sm text-muted-foreground">
          {caption}
        </caption>
        <thead className="border-y border-border bg-surface-muted">
          <tr>
            {columns.map((column) => {
              const align = column.align ?? 'start';
              const direction = sort?.columnId === column.id ? sort.direction : undefined;
              return (
                <th
                  key={column.id}
                  scope="col"
                  aria-sort={column.sortable ? (direction ?? 'none') : undefined}
                  className={cn(
                    ALIGN_CLASSES[align],
                    'px-3 py-2.5 text-sm font-medium text-foreground sm:px-4',
                  )}
                >
                  {column.sortable ? (
                    <div className={cn('flex min-w-0', JUSTIFY_CLASSES[align])}>
                      <BaseButton
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort(column)}
                        className="-mx-2 max-w-full whitespace-normal"
                      >
                        <span className="whitespace-normal break-words">{column.header}</span>
                        {direction ? (
                          <BaseIcon
                            name="ChevronDown"
                            size="sm"
                            className={cn(
                              'transition-transform motion-reduce:transition-none',
                              direction === 'ascending' && 'rotate-180',
                            )}
                          />
                        ) : null}
                      </BaseButton>
                    </div>
                  ) : (
                    <span className="whitespace-normal break-words">{column.header}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {isLoading ? (
            Array.from({ length: skeletonRowCount }, (_, rowIndex) => (
              <tr key={`skeleton-row-${rowIndex}`}>
                {columns.map((column) => (
                  <td key={column.id} className="px-3 py-3 sm:px-4">
                    <BaseSkeleton variant="text" size="md" mode="block" className="w-full" />
                  </td>
                ))}
              </tr>
            ))
          ) : rows.length === 0 ? (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="px-4 py-8 text-center text-sm text-muted-foreground"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, rowIndex) => (
              <tr key={getRowKey(row, rowIndex)}>
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={cn(
                      ALIGN_CLASSES[column.align ?? 'start'],
                      'px-3 py-3 align-top text-sm text-foreground sm:px-4',
                      column.className,
                    )}
                  >
                    {column.cell(row, rowIndex)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Generic semantic table primitive with typed columns, caption, empty state,
 * loading skeletons, and optional controlled sorting.
 *
 * The wrapper is a keyboard-focusable, horizontally scrollable region so wide
 * tables stay usable on mobile without breaking the page layout. Loading takes
 * precedence over rows/empty state, sets aria-busy, announces `loadingLabel`,
 * and shows layout-stable skeleton rows. Error/retry states are composed by
 * consumers. Sorting is controlled: pass `sort` and `onSortChange`.
 */
export const BaseTable = forwardRef(BaseTableComponent) as <T>(
  props: BaseTableProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;
