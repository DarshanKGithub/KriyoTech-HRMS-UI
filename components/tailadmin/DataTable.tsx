'use client';

import { useState, useMemo, type ReactNode, type HTMLAttributes } from 'react';
import clsx from 'clsx';
import { TailAdminIcon } from './Icon';
import { TailAdminButton } from './Button';
import { TailAdminInput } from './Input';
import { TailAdminSelect } from './Select';
import { TailAdminPagination } from './Pagination';
import { TailAdminLoadingState } from './LoadingState';

export interface Column<T> {
  key: string;
  header: string;
  accessor?: string | ((row: T) => ReactNode);
  render?: (row: T, index: number) => ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  filterType?: 'text' | 'select' | 'date' | 'number';
  filterOptions?: Array<{ value: string; label: string }>;
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
  headerClassName?: string;
  cellClassName?: string;
  sticky?: 'left' | 'right';
}

// Type helper to get the value from an accessor
type AccessorValue<T> = T extends (row: infer R) => ReactNode ? ReactNode 
  : T extends string ? ReactNode 
  : ReactNode;

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  // Pagination
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
    pageSizeOptions?: number[];
    showPageSize?: boolean;
    showTotal?: boolean;
  };
  // Sorting
  sorting?: {
    field: string;
    direction: 'asc' | 'desc';
    onChange: (field: string, direction: 'asc' | 'desc') => void;
  };
  // Selection
  selection?: {
    selected: string[];
    onChange: (ids: string[]) => void;
    selectAll?: boolean;
    onSelectAll?: (selected: boolean) => void;
  };
  // Row actions
  rowActions?: (row: T) => ReactNode;
  rowClick?: (row: T, event: React.MouseEvent) => void;
  // Loading/Empty/Error states
  loading?: boolean;
  emptyMessage?: string;
  emptyIcon?: ReactNode;
  // Toolbar
  toolbar?: ReactNode;
  showSearch?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  // Styling
  className?: string;
  striped?: boolean;
  hoverable?: boolean;
  bordered?: boolean;
  compact?: boolean;
  // Virtualization (for large datasets)
  virtualized?: boolean;
  rowHeight?: number;
  // Footer
  footer?: ReactNode;
  // Caption
  caption?: string;
}

function TailAdminTableHead<T>({
  columns,
  sorting,
  selection,
  onSelectAll,
  className,
}: {
  columns: Column<T>[];
  sorting?: DataTableProps<T>['sorting'];
  selection?: DataTableProps<T>['selection'];
  onSelectAll?: (selected: boolean) => void;
  className?: string;
}) {
  return (
    <thead className={clsx('border-b border-line bg-canvas', className)}>
      <tr className="text-left">
        {selection && (
          <th scope="col" className="px-4 py-3 w-12">
            <input
              type="checkbox"
              checked={selection.selectAll}
              onChange={(e) => onSelectAll?.(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
              aria-label="Select all rows"
            />
          </th>
        )}
        {columns.map((column) => (
          <th
            key={column.key}
            scope="col"
            className={clsx(
              'px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-muted',
              'border-b border-line',
              'whitespace-nowrap',
              column.align === 'center' && 'text-center',
              column.align === 'right' && 'text-right',
              column.sortable && 'cursor-pointer select-none hover:text-secondary',
              column.sticky === 'left' && 'sticky left-0 z-10 bg-canvas',
              column.sticky === 'right' && 'sticky right-0 z-10 bg-canvas',
              column.headerClassName
            )}
            style={{
              width: column.width,
              minWidth: column.minWidth,
              maxWidth: column.maxWidth,
            }}
            onClick={() => column.sortable && sorting?.onChange(column.key, sorting.field === column.key && sorting.direction === 'asc' ? 'desc' : 'asc')}
          >
            <div className="flex items-center gap-1.5">
              <span>{column.header}</span>
              {column.sortable && sorting && (
                <TailAdminIcon
                  name={sorting.field === column.key ? (sorting.direction === 'asc' ? 'chevron-up' : 'chevron-down') : 'sort'}
                  className={clsx('size-4', sorting.field === column.key ? 'text-brand-600' : 'text-gray-400')}
                />
              )}
            </div>
          </th>
        ))}
      </tr>
    </thead>
  );
}

function TailAdminTableBody<T>({
  columns,
  data,
  keyExtractor,
  selection,
  rowActions,
  rowClick,
  loading,
  emptyMessage,
  emptyIcon,
  striped,
  hoverable,
  compact,
  className,
}: {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  selection?: DataTableProps<T>['selection'];
  rowActions?: DataTableProps<T>['rowActions'];
  rowClick?: DataTableProps<T>['rowClick'];
  loading?: boolean;
  emptyMessage?: string;
  emptyIcon?: ReactNode;
  striped?: boolean;
  hoverable?: boolean;
  compact?: boolean;
  className?: string;
}) {
  if (loading) {
    return (
      <tbody className={className}>
        <tr>
          <td colSpan={columns.length + (selection ? 1 : 0)} className="px-4 py-8 text-center">
            <TailAdminLoadingState label="Loading data..." />
          </td>
        </tr>
      </tbody>
    );
  }

  if (data.length === 0) {
    return (
      <tbody className={className}>
        <tr>
          <td colSpan={columns.length + (selection ? 1 : 0)} className="px-4 py-12 text-center">
            <div className="flex flex-col items-center gap-3">
              {emptyIcon || (
                <TailAdminIcon name="directory" className="size-12 text-gray-300 dark:text-gray-600" />
              )}
              <p className="font-semibold text-secondary">{emptyMessage || 'No data available'}</p>
            </div>
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody className={clsx('divide-y divide-line', className)}>
      {data.map((row, rowIndex) => {
        const rowKey = keyExtractor(row);
        const isSelected = selection?.selected.includes(rowKey);
        const hasActions = rowActions && rowActions(row);

        return (
          <tr
            key={rowKey}
            className={clsx(
              'transition-colors',
              hoverable && 'hover:bg-gray-50 dark:hover:bg-white/5',
              striped && rowIndex % 2 === 1 && 'bg-gray-50/50 dark:bg-white/5',
              isSelected && 'bg-brand-50/50 dark:bg-brand-900/20',
              rowClick && 'cursor-pointer',
              compact && 'h-10'
            )}
            onClick={(e) => rowClick && !hasActions && rowClick(row, e)}
            onDoubleClick={(e) => rowClick && rowClick(row, e)}
          >
            {selection && (
              <td className="px-4 py-3 w-12">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={(e) => {
                    e.stopPropagation();
                    const newSelected = e.target.checked
                      ? [...(selection.selected || []), rowKey]
                      : (selection.selected || []).filter((id) => id !== rowKey);
                    selection.onChange?.(newSelected);
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                  aria-label={`Select row ${rowIndex + 1}`}
                />
              </td>
            )}
            {columns.map((column) => (
              <td
                key={column.key}
                className={clsx(
                  'px-4 py-3 text-sm text-secondary',
                  'whitespace-nowrap',
                  column.align === 'center' && 'text-center',
                  column.align === 'right' && 'text-right',
                  column.cellClassName
                )}
                style={{
                  width: column.width,
                  minWidth: column.minWidth,
                  maxWidth: column.maxWidth,
                }}
              >
                {column.render
                  ? ((column.render as (row: T, index: number) => ReactNode)(row, rowIndex) as ReactNode)
                  : column.accessor
                    ? typeof column.accessor === 'function'
                      ? ((column.accessor as (row: T) => ReactNode)(row) as ReactNode)
                      : ((row as Record<string, unknown>)[column.accessor] as ReactNode)
                    : ((row as Record<string, unknown>)[column.key] as ReactNode)}
              </td>
            ))}
            {hasActions && (
              <td className="px-4 py-3 w-32 text-right">
                <div className="flex items-center justify-end gap-1.5">
                  {rowActions(row)}
                </div>
              </td>
            )}
          </tr>
        );
      })}
    </tbody>
  );
}

export function TailAdminDataTable<T>({
  columns,
  data,
  keyExtractor,
  pagination,
  sorting,
  selection,
  rowActions,
  rowClick,
  loading = false,
  emptyMessage,
  emptyIcon,
  toolbar,
  showSearch = false,
  searchPlaceholder = 'Search...',
  searchValue,
  onSearchChange,
  className,
  striped = true,
  hoverable = true,
  bordered = true,
  compact = false,
  virtualized = false,
  rowHeight = 48,
  footer,
  caption,
}: DataTableProps<T>) {
  const [localSearch, setLocalSearch] = useState(searchValue || '');
  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
    onSearchChange?.(value);
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      selection?.onChange?.(data.map(keyExtractor));
    } else {
      selection?.onChange?.([]);
    }
  };

  const selectAll = selection && data.length > 0 && selection.selected.length === data.length;
  const selectIndeterminate = selection && selection.selected.length > 0 && selection.selected.length < data.length;

  return (
    <div className={clsx('overflow-hidden rounded-2xl border border-line bg-white dark:bg-gray-900', className)}>
      {caption && <caption className="sr-only">{caption}</caption>}

      {(toolbar || showSearch) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          {toolbar && <div className="flex-1">{toolbar}</div>}
          {showSearch && (
            <div className="w-full max-w-xs">
              <TailAdminInput
                placeholder={searchPlaceholder}
                value={localSearch}
                onChange={(e) => handleSearchChange(e.target.value)}
                leading={<TailAdminIcon name="search" className="size-5" />}
              />
            </div>
          )}
        </div>
      )}

      <div className={clsx('overflow-x-auto', virtualized && 'max-h-[600px]')}>
        <table className="min-w-full border-separate border-spacing-0" role="grid">
          <TailAdminTableHead
            columns={columns}
            sorting={sorting}
            selection={selection ? { ...selection, selectAll, onSelectAll: handleSelectAll } : undefined}
          />
          <TailAdminTableBody
            columns={columns}
            data={data}
            keyExtractor={keyExtractor}
            selection={selection}
            rowActions={rowActions}
            rowClick={rowClick}
            loading={loading}
            emptyMessage={emptyMessage}
            emptyIcon={emptyIcon}
            striped={striped}
            hoverable={hoverable}
            compact={compact}
          />
          {footer && <tfoot>{footer}</tfoot>}
        </table>
      </div>

      {pagination && (
        <TailAdminPagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onChange={pagination.onChange}
          pageSizeOptions={pagination.pageSizeOptions}
          showPageSize={pagination.showPageSize}
          showTotal={pagination.showTotal}
          className="border-t border-line"
        />
      )}
    </div>
  );
}

// Re-export basic table components for simpler use cases
export { TailAdminTable, TailAdminTableHead, TailAdminTableBody, TailAdminTableRow, TailAdminTableCell } from './Table';