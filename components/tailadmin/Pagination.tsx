'use client';

import { useMemo } from 'react';
import clsx from 'clsx';
import { TailAdminButton } from './Button';
import { TailAdminSelect } from './Select';
import { TailAdminIcon } from './Icon';

interface TailAdminPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number, pageSize: number) => void;
  pageSizeOptions?: number[];
  showPageSize?: boolean;
  showTotal?: boolean;
  className?: string;
  siblingCount?: number;
  boundaryCount?: number;
}

export function TailAdminPagination({
  page,
  pageSize,
  total,
  onChange,
  pageSizeOptions = [10, 20, 50, 100],
  showPageSize = true,
  showTotal = true,
  className,
  siblingCount = 1,
  boundaryCount = 1,
}: TailAdminPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const pages = useMemo(() => {
    const pages: (number | 'ellipsis')[] = [];
    const startBoundary = Array.from({ length: boundaryCount }, (_, i) => i + 1);
    const endBoundary = Array.from({ length: boundaryCount }, (_, i) => totalPages - i).reverse();

    const startSiblings = Array.from(
      { length: siblingCount },
      (_, i) => currentPage - siblingCount + i
    ).filter((p) => p > boundaryCount && p < totalPages - boundaryCount + 1);

    const endSiblings = Array.from(
      { length: siblingCount },
      (_, i) => currentPage + i + 1
    ).filter((p) => p > boundaryCount && p < totalPages - boundaryCount + 1);

    const allPages = [
      ...startBoundary,
      ...(startBoundary[boundaryCount - 1] && startSiblings[0] && startSiblings[0] > startBoundary[boundaryCount - 1] + 1 ? ['ellipsis'] : []),
      ...startSiblings,
      currentPage,
      ...endSiblings,
      ...(endSiblings[endSiblings.length - 1] && endBoundary[0] && endSiblings[endSiblings.length - 1] < endBoundary[0] - 1 ? ['ellipsis'] : []),
      ...endBoundary,
    ].filter((p, i, arr) => arr.indexOf(p) === i);

    return allPages;
  }, [currentPage, totalPages, siblingCount, boundaryCount]);

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, total);

  return (
    <nav
      aria-label="Pagination"
      className={clsx('flex flex-wrap items-center justify-between gap-3 px-4 py-3', className)}
    >
      {showTotal && total > 0 && (
        <div className="flex items-center text-sm text-muted shrink-0">
          <span>Showing <strong>{startItem}</strong> to <strong>{endItem}</strong> of <strong>{total}</strong> results</span>
        </div>
      )}

      <div className="flex items-center gap-2">
        {showPageSize && (
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="shrink-0">Rows per page:</span>
            <TailAdminSelect
              value={String(pageSize)}
              onChange={(value: string) => onChange(1, Number(value))}
              className="h-9 w-auto min-w-[80px] px-2"
              options={pageSizeOptions.map((size) => ({ value: String(size), label: `${size} / page` }))}
            />
          </div>
        )}

        <div className="flex items-center gap-1">
          <TailAdminButton
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => onChange(currentPage - 1, pageSize)}
            aria-label="Previous page"
            startIcon={<TailAdminIcon name="chevron-left" className="size-4" />}
          >
            Previous
          </TailAdminButton>

          <div className="flex items-center gap-1" role="navigation" aria-label="Page numbers">
            {pages.map((pageItem, index) =>
              pageItem === 'ellipsis' ? (
                <span key={`ellipsis-${index}`} className="px-2 text-sm text-muted" aria-hidden="true">
                  …
                </span>
              ) : (
                <TailAdminButton
                  key={pageItem}
                  variant={pageItem === currentPage ? 'primary' : 'outline'}
                  size="sm"
                  disabled={pageItem === currentPage}
                  onClick={() => onChange(Number(pageItem), pageSize)}
                  aria-label={`Page ${pageItem}`}
                  aria-current={pageItem === currentPage ? 'page' : undefined}
                  className="min-w-[36px] h-9"
                >
                  {pageItem}
                </TailAdminButton>
              )
            )}
          </div>

          <TailAdminButton
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => onChange(currentPage + 1, pageSize)}
            aria-label="Next page"
            endIcon={<TailAdminIcon name="chevron-right" className="size-4" />}
          >
            Next
          </TailAdminButton>
        </div>
      </div>
    </nav>
  );
}