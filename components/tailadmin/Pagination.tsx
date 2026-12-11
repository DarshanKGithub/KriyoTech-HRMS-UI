'use client';

import type { ReactNode } from 'react';
import clsx from 'clsx';
import { TailAdminButton } from './Button';
import { TailAdminSelect } from './Select';
import { TailAdminIcon } from './Icon';

/**
 * TailAdmin Pagination component
 * Supports page navigation, page size selection, and customizable display
 */

interface TailAdminPaginationProps {
  page: number; // 0-indexed
  pageSize: number;
  total: number;
  onChange: (page: number, pageSize: number) => void;
  pageSizeOptions?: number[];
  showPageSize?: boolean;
  showTotal?: boolean;
  showFirstLast?: boolean;
  maxPageButtons?: number;
  className?: string;
  ariaLabel?: string;
}

export function TailAdminPagination({
  page,
  pageSize,
  total,
  onChange,
  pageSizeOptions = [10, 20, 50, 100],
  showPageSize = true,
  showTotal = true,
  showFirstLast = true,
  maxPageButtons = 5,
  className,
  ariaLabel = 'Pagination',
}: TailAdminPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages - 1);
  const startItem = total === 0 ? 0 : currentPage * pageSize + 1;
  const endItem = Math.min((currentPage + 1) * pageSize, total);

  const getPageButtons = (): (number | 'ellipsis')[] => {
    if (totalPages <= maxPageButtons) {
      return Array.from({ length: totalPages }, (_, i) => i);
    }

    const buttons: (number | 'ellipsis')[] = [];
    const half = Math.floor(maxPageButtons / 2);

    // Always show first page
    buttons.push(0);

    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages - 2, currentPage + half);

    if (currentPage <= half) {
      end = Math.min(totalPages - 2, maxPageButtons - 2);
    } else if (currentPage >= totalPages - 1 - half) {
      start = Math.max(1, totalPages - 1 - (maxPageButtons - 2));
    }

    if (start > 1) {
      buttons.push('ellipsis');
    }

    for (let i = start; i <= end; i++) {
      buttons.push(i);
    }

    if (end < totalPages - 2) {
      buttons.push('ellipsis');
    }

    // Always show last page
    buttons.push(totalPages - 1);

    return buttons;
  };

  const pageButtons = getPageButtons();

  return (
    <nav
      aria-label={ariaLabel}
      className={clsx('flex flex-wrap items-center justify-between gap-3 px-4 py-3', className)}
    >
      {showTotal && (
        <div className="flex items-center text-sm text-muted shrink-0">
          {total === 0 ? (
            'No items'
          ) : (
            <>
              Showing <span className="font-medium">{startItem.toLocaleString()}</span>–{' '}
              <span className="font-medium">{endItem.toLocaleString()}</span> of{' '}
              <span className="font-medium">{total.toLocaleString()}</span> items
            </>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {showPageSize && (
          <TailAdminSelect
            value={String(pageSize)}
            onChange={(value: string) => onChange(0, Number(value))}
            options={pageSizeOptions.map((size) => ({ value: String(size), label: `${size} / page` }))}
            className="h-9 w-auto min-w-[80px] px-2"
            aria-label="Items per page"
          />
        )}

        <div className="flex items-center gap-1" role="navigation" aria-label="Page navigation">
          {showFirstLast && (
            <TailAdminButton
              variant="outline"
              size="sm"
              onClick={() => onChange(0, pageSize)}
              disabled={currentPage === 0}
              aria-label="First page"
              title="First page"
            >
              <TailAdminIcon name="chevrons-left" className="size-4" />
            </TailAdminButton>
          )}

          <TailAdminButton
            variant="outline"
            size="sm"
            onClick={() => onChange(currentPage - 1, pageSize)}
            disabled={currentPage === 0}
            aria-label="Previous page"
            title="Previous page"
          >
            <TailAdminIcon name="chevron-left" className="size-4" />
          </TailAdminButton>

          {pageButtons.map((btn, index) => (
            <span key={index} className="flex items-center">
              {btn === 'ellipsis' ? (
                <span className="px-2 text-muted" aria-hidden="true">…</span>
              ) : (
                <TailAdminButton
                  variant={currentPage === btn ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => onChange(btn, pageSize)}
                  aria-label={`Page ${btn + 1}`}
                  aria-current={currentPage === btn ? 'page' : undefined}
                  className="min-w-9"
                >
                  {btn + 1}
                </TailAdminButton>
              )}
            </span>
          ))}

          <TailAdminButton
            variant="outline"
            size="sm"
            onClick={() => onChange(currentPage + 1, pageSize)}
            disabled={currentPage >= totalPages - 1}
            aria-label="Next page"
            title="Next page"
          >
            <TailAdminIcon name="chevron-right" className="size-4" />
          </TailAdminButton>

          {showFirstLast && (
            <TailAdminButton
              variant="outline"
              size="sm"
              onClick={() => onChange(totalPages - 1, pageSize)}
              disabled={currentPage >= totalPages - 1}
              aria-label="Last page"
              title="Last page"
            >
              <TailAdminIcon name="chevrons-right" className="size-4" />
            </TailAdminButton>
          )}
        </div>
      </div>
    </nav>
  );
}

/**
 * Simple pagination for compact spaces
 */
interface SimplePaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number, pageSize: number) => void;
  className?: string;
}

export function SimplePagination({
  page,
  pageSize,
  total,
  onChange,
  className,
}: SimplePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages - 1);

  return (
    <div className={clsx('flex items-center justify-between gap-3 px-4 py-3', className)}>
      <p className="text-sm text-muted">
        Page <span className="font-medium">{currentPage + 1}</span> of <span className="font-medium">{totalPages}</span>
      </p>
      <div className="flex items-center gap-2">
        <TailAdminButton
          variant="outline"
          size="sm"
          onClick={() => onChange(currentPage - 1, pageSize)}
          disabled={currentPage === 0}
          aria-label="Previous"
        >
          Previous
        </TailAdminButton>
        <TailAdminButton
          variant="outline"
          size="sm"
          onClick={() => onChange(currentPage + 1, pageSize)}
          disabled={currentPage >= totalPages - 1}
          aria-label="Next"
        >
          Next
        </TailAdminButton>
      </div>
    </div>
  );
}