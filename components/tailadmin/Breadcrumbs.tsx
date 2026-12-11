'use client';

import { useMemo, type ReactNode } from 'react';
import clsx from 'clsx';
import Link from 'next/link';
import { TailAdminIcon } from './Icon';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

interface TailAdminBreadcrumbsProps {
  items: BreadcrumbItem[];
  separator?: ReactNode;
  className?: string;
  maxItems?: number;
  collapseAfter?: number;
}

export function TailAdminBreadcrumbs({
  items,
  separator = <TailAdminIcon name="chevron-right" className="size-4 text-muted" />,
  className,
  maxItems = 7,
  collapseAfter = 5,
}: TailAdminBreadcrumbsProps) {
  const displayItems = useMemo(() => {
    if (items.length <= maxItems) return items;

    const firstItems = items.slice(0, collapseAfter);
    const lastItem = items[items.length - 1];

    return [
      ...firstItems,
      { label: '…', disabled: true },
      lastItem,
    ];
  }, [items, maxItems, collapseAfter]);

  return (
    <nav
      aria-label="Breadcrumb"
      className={clsx('flex flex-wrap items-center gap-1.5 text-sm', className)}
    >
      <ol className="flex flex-wrap items-center gap-1.5" role="list">
        {displayItems.map((item, index) => (
          <li key={index} className="flex items-center gap-1.5">
            {index > 0 && (
              <span className="flex-shrink-0 text-muted" aria-hidden="true">
                {separator}
              </span>
            )}
            {item.href && !item.disabled ? (
              <Link
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                href={item.href as any}
                className={clsx(
                  'flex items-center gap-1.5 text-muted hover:text-brand-600 dark:hover:text-brand-400',
                  'transition-colors',
                  item.disabled && 'pointer-events-none opacity-50'
                )}
                aria-current={index === displayItems.length - 1 ? 'page' : undefined}
              >
                {item.icon && <span className="flex-shrink-0" aria-hidden="true">{item.icon}</span>}
                <span>{item.label}</span>
              </Link>
            ) : (
              <span
                className={clsx(
                  'flex items-center gap-1.5',
                  item.disabled || index === displayItems.length - 1
                    ? 'text-secondary font-medium'
                    : 'text-muted'
                )}
                aria-current={index === displayItems.length - 1 ? 'page' : undefined}
              >
                {item.icon && <span className="flex-shrink-0" aria-hidden="true">{item.icon}</span>}
                <span>{item.label}</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

interface TailAdminBreadcrumbItemProps {
  label: string;
  href?: string;
  icon?: ReactNode;
  isActive?: boolean;
  className?: string;
}

export function TailAdminBreadcrumbItem({
  label,
  href,
  icon,
  isActive = false,
  className,
}: TailAdminBreadcrumbItemProps) {
  return (
    <li className="flex items-center gap-1.5">
      {href && !isActive ? (
        <Link
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          href={href as any}
          className="text-sm text-muted hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
        >
          {icon && <span aria-hidden="true">{icon}</span>}
          <span>{label}</span>
        </Link>
      ) : (
        <span
          className={clsx('text-sm', isActive ? 'font-medium text-secondary' : 'text-muted', className)}
          aria-current={isActive ? 'page' : undefined}
        >
          {icon && <span aria-hidden="true">{icon}</span>}
          <span>{label}</span>
        </span>
      )}
    </li>
  );
}