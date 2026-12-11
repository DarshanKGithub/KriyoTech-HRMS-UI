'use client';

import { useRef, useEffect, type ReactNode, type CSSProperties, type InputHTMLAttributes } from 'react';
import clsx from 'clsx';
import { TailAdminTable, TailAdminTableHead, TailAdminTableBody, TailAdminTableRow, TailAdminTableCell } from './Table';
import { TailAdminButton } from './Button';
import { TailAdminInput } from './Input';
import { TailAdminSelect } from './Select';
import { TailAdminPagination } from './Pagination';
import { TailAdminIcon } from './Icon';
import { TailAdminCard } from './Card';

/**
 * TailAdminDataTable - Feature-rich data table with sorting, filtering, pagination, and selection
 * Replaces MUI X DataGrid with TailAdmin styling
 */

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
  headerClassName?: string;
}

export interface SortConfig {
  field: string;
  direction: 'asc' | 'desc';
}

export interface FilterConfig {
  field: string;
  value: string;
}

export interface PaginationConfig {
  page: number;
  pageSize: number;
  total: number;
}

export interface SelectionConfig {
  selected: string[];
  onChange: (ids: string[]) => void;
}

interface TailAdminDataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  // Sorting
  sortConfig?: SortConfig;
  onSort?: (field: string) => void;
  // Filtering
  filterConfigs?: FilterConfig[];
  onFilter?: (field: string, value: string) => void;
  // Pagination
  pagination?: PaginationConfig;
  onPaginationChange: (page: number, pageSize: number) => void;
  pageSizeOptions?: number[];
  // Selection
  selection?: SelectionConfig;
  // Row actions
  rowActions?: (row: T) => ReactNode;
  rowClick?: (row: T) => void;
  // Loading/Empty states
  loading?: boolean;
  emptyMessage?: string;
  loadingMessage?: string;
  // Customization
  striped?: boolean;
  hoverable?: boolean;
  bordered?: boolean;
  compact?: boolean;
  className?: string;
  // Toolbar
  showSearch?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  toolbarActions?: ReactNode;
  // Row expansion
  expandable?: boolean;
  expandedRows?: Set<string>;
  onRowExpand?: (key: string) => void;
  renderExpanded?: (row: T) => ReactNode;
}

function defaultKeyExtractor<T>(row: T): string {
  return (row as any).id ?? JSON.stringify(row);
}

export function TailAdminDataTable<T>({
  columns,
  data,
  keyExtractor = defaultKeyExtractor,
  sortConfig,
  onSort,
  filterConfigs = [],
  onFilter,
  pagination,
  onPaginationChange,
  pageSizeOptions = [10, 20, 50, 100],
  selection,
  rowActions,
  rowClick,
  loading = false,
  emptyMessage = 'No data available',
  loadingMessage = 'Loading data…',
  striped = true,
  hoverable = true,
  bordered = true,
  compact = false,
  className,
  showSearch = false,
  searchPlaceholder = 'Search…',
  searchValue = '',
  onSearchChange,
  toolbarActions,
  expandable = false,
  expandedRows = new Set(),
  onRowExpand,
  renderExpanded,
}: TailAdminDataTableProps<T>) {
  const getFilterValue = (field: string) => filterConfigs.find((f) => f.field === field)?.value ?? '';
  const isExpanded = (key: string) => expandedRows.has(key);
  const isSelected = (key: string) => selection?.selected.includes(key) ?? false;
  const allSelected = data.length > 0 && data.every((row) => isSelected(keyExtractor(row)));
  const someSelected = data.some((row) => isSelected(keyExtractor(row)));

  const selectAllRef = useRef<HTMLInputElement>(null);

  // Handle indeterminate state for select all checkbox
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected && !allSelected;
    }
  }, [allSelected, someSelected]);

  const handleSelectAll = () => {
    if (!selection) return;
    if (allSelected) {
      selection.onChange([]);
    } else {
      selection.onChange(data.map(keyExtractor));
    }
  };

  const handleRowSelect = (key: string, selected: boolean) => {
    if (!selection) return;
    if (selected) {
      selection.onChange([...selection.selected, key]);
    } else {
      selection.onChange(selection.selected.filter((k) => k !== key));
    }
  };

  const handleHeaderClick = (column: Column<T>) => {
    if (column.sortable && onSort) {
      onSort(column.key);
    }
  };

  const handleFilterChange = (field: string, value: string) => {
    if (onFilter) {
      onFilter(field, value);
    }
  };

  if (loading) {
    return (
      <TailAdminCard className={className}>
        <div role="status" aria-label={loadingMessage} className="animate-pulse space-y-4 p-5">
          <div className="h-10 w-1/4 rounded bg-canvas" />
          <div className="h-48 rounded-lg bg-canvas" />
        </div>
      </TailAdminCard>
    );
  }

  return (
    <TailAdminCard className={clsx('overflow-hidden', className)}>
      {(showSearch || toolbarActions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex items-center gap-3">
            {showSearch && (
              <TailAdminInput
                type="search"
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="max-w-xs"
                leading={<TailAdminIcon name="search" className="size-4" />}
              />
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">{toolbarActions}</div>
        </div>
      )}

      <div className="overflow-x-auto">
        <TailAdminTable
          aria-label="Data table"
          className={clsx(
            'min-w-full',
            compact && 'text-xs',
          )}
        >
          <TailAdminTableHead>
            <TailAdminTableRow>
              {selection && (
                <TailAdminTableCell
                  isHeader
                  className="w-12 text-center"
                  style={{ width: '48px' }}
                >
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    checked={allSelected}
                    onChange={() => handleSelectAll()}
                    aria-label="Select all rows"
                    className="rounded border-line text-brand-600 focus:ring-brand-500"
                  />
                </TailAdminTableCell>
              )}
              {expandable && (
                <TailAdminTableCell isHeader className="w-12 text-center" style={{ width: '48px' }} />
              )}
              {columns.map((column) => (
                <TailAdminTableCell
                  key={column.key}
                  isHeader
                  className={clsx(
                    column.headerClassName,
                    column.sortable && 'cursor-pointer select-none hover:bg-canvas',
                    column.align === 'center' && 'text-center',
                    column.align === 'right' && 'text-right',
                  )}
                  style={{
                    width: column.width,
                    minWidth: column.minWidth,
                    maxWidth: column.maxWidth,
                  } as CSSProperties}
                  onClick={() => handleHeaderClick(column)}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{column.header}</span>
                    {column.sortable && sortConfig?.field === column.key && (
                      <TailAdminIcon
                        name={sortConfig.direction === 'asc' ? 'chevron-up' : 'chevron-down'}
                        className="size-4 text-brand-600"
                      />
                    )}
                    {column.sortable && sortConfig?.field !== column.key && (
                      <TailAdminIcon name="sort" className="size-4 text-gray-300" />
                    )}
                  </div>
                  {column.filterable && (
                    <TailAdminInput
                      type="text"
                      placeholder="Filter"
                      value={getFilterValue(column.key)}
                      onChange={(e) => handleFilterChange(column.key, e.target.value)}
                      className="mt-1.5 max-w-xs text-sm"
                    />
                  )}
                </TailAdminTableCell>
              ))}
              {rowActions && (
                <TailAdminTableCell isHeader className="w-32 text-center" style={{ width: '128px' }}>
                  Actions
                </TailAdminTableCell>
              )}
            </TailAdminTableRow>
          </TailAdminTableHead>

          <TailAdminTableBody>
            {data.length === 0 ? (
              <TailAdminTableRow>
                <TailAdminTableCell
                  colSpan={columns.length + (selection ? 1 : 0) + (expandable ? 1 : 0) + (rowActions ? 1 : 0)}
                  className="py-12 text-center text-muted"
                >
                  {emptyMessage}
                </TailAdminTableCell>
              </TailAdminTableRow>
            ) : (
              data.map((row, rowIndex) => {
                const key = keyExtractor(row);
                const expanded = isExpanded(key);

                return (
                  <>
                    <TailAdminTableRow
                      key={key}
                      className={clsx(
                        hoverable && 'hover:bg-gray-50 dark:hover:bg-white/5',
                        striped && rowIndex % 2 === 1 && 'bg-gray-25 dark:bg-white/5',
                        rowClick && 'cursor-pointer',
                        expanded && 'bg-brand-50/50 dark:bg-brand-500/5',
                      )}
                      onClick={() => rowClick?.(row)}
                    >
                      {selection && (
                        <TailAdminTableCell className="w-12 text-center" style={{ width: '48px' }}>
                          <input
                            type="checkbox"
                            checked={isSelected(key)}
                            onChange={(e) => handleRowSelect(key, e.target.checked)}
                            aria-label={`Select row ${rowIndex + 1}`}
                            className="rounded border-line text-brand-600 focus:ring-brand-500"
                          />
                        </TailAdminTableCell>
                      )}
                      {expandable && (
                        <TailAdminTableCell className="w-12 text-center" style={{ width: '48px' }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRowExpand?.(key);
                            }}
                            aria-label={expanded ? 'Collapse row' : 'Expand row'}
                            aria-expanded={expanded}
                            className="inline-flex items-center justify-center text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
                          >
                            <TailAdminIcon
                              name={expanded ? 'chevron-down' : 'chevron-right'}
                              className="size-4 transition-transform duration-200"
                            />
                          </button>
                        </TailAdminTableCell>
                      )}
                      {columns.map((column) => (
                        <TailAdminTableCell
                          key={column.key}
                          className={clsx(
                            column.className,
                            column.align === 'center' && 'text-center',
                            column.align === 'right' && 'text-right',
                          )}
                          style={{
                            width: column.width,
                            minWidth: column.minWidth,
                            maxWidth: column.maxWidth,
                          } as CSSProperties}
                        >
                          {column.render ? column.render(row, rowIndex) : (row as any)[column.key]}
                        </TailAdminTableCell>
                      ))}
                      {rowActions && (
                        <TailAdminTableCell className="w-32 text-center" style={{ width: '128px' }}>
                          <div className="inline-flex justify-center">{rowActions(row)}</div>
                        </TailAdminTableCell>
                      )}
                    </TailAdminTableRow>

                    {expanded && renderExpanded && (
                      <TailAdminTableRow>
                        <TailAdminTableCell
                          colSpan={columns.length + (selection ? 1 : 0) + (expandable ? 1 : 0) + (rowActions ? 1 : 0)}
                          className="bg-gray-25 dark:bg-white/5 border-t border-line px-0"
                        >
                          <div className="p-4">{renderExpanded(row)}</div>
                        </TailAdminTableCell>
                      </TailAdminTableRow>
                    )}
                  </>
                );
              })
            )}
          </TailAdminTableBody>
        </TailAdminTable>
      </div>

      {pagination && (
        <TailAdminPagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onChange={onPaginationChange}
          pageSizeOptions={pageSizeOptions}
          className="border-t border-line"
        />
      )}
    </TailAdminCard>
  );
}