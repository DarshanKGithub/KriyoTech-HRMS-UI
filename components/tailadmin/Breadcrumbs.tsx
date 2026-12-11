'use client';

import Link from 'next/link';
import type { Route } from 'next';
import type { ReactNode } from 'react';
import clsx from 'clsx';
import { TailAdminIcon } from './Icon';

/**
 * TailAdmin Breadcrumbs component
 * Replaces MUI Breadcrumbs with TailAdmin styling
 */

export interface BreadcrumbItem {
  label: string;
  href?: Route;
  icon?: ReactNode;
  disabled?: boolean;
}

interface TailAdminBreadcrumbsProps {
  items: BreadcrumbItem[];
  separator?: ReactNode;
  className?: string;
  ariaLabel?: string;
  maxItems?: number;
  collapseAfter?: number;
}

export function TailAdminBreadcrumbs({
  items,
  separator,
  className,
  ariaLabel = 'Breadcrumb',
  maxItems = 7,
  collapseAfter = 3,
}: TailAdminBreadcrumbsProps) {
  const DefaultSeparator = (
    <TailAdminIcon name="chevron-right" className="size-4 text-gray-400 mx-1" aria-hidden="true" />
  );

  const Sep = separator ?? DefaultSeparator;

  // Collapse middle items if too many
  let displayItems = items;
  if (items.length > maxItems) {
    const firstItems = items.slice(0, collapseAfter);
    const lastItems = items.slice(-(maxItems - collapseAfter));
    displayItems = [
      ...firstItems,
      { label: '…', disabled: true },
      ...lastItems,
    ];
  }

  return (
    <nav
      aria-label={ariaLabel}
      className={clsx('flex flex-wrap items-center gap-1 text-sm', className)}
    >
      <ol className="flex flex-wrap items-center gap-1" role="list">
        {displayItems.map((item, index) => (
          <li key={index} className="flex items-center gap-1">
            {index > 0 && <span className="flex-shrink-0 text-gray-400" aria-hidden="true">{Sep}</span>}
            {item.href && !item.disabled ? (
              <Link
                href={item.href}
                className={clsx(
                  'flex items-center gap-1 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors',
                  item.disabled && 'pointer-events-none opacity-50',
                )}
              >
                {item.icon && <span className="flex size-4" aria-hidden="true">{item.icon}</span>}
                <span>{item.label}</span>
              </Link>
            ) : (
              <span
                className={clsx(
                  'flex items-center gap-1 text-gray-900 dark:text-white font-medium',
                  item.disabled && 'text-gray-400 dark:text-gray-500',
                )}
                aria-current={index === displayItems.length - 1 && !item.disabled ? 'page' : undefined}
              >
                {item.icon && <span className="flex size-4" aria-hidden="true">{item.icon}</span>}
                <span>{item.label}</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Auto-generated breadcrumbs from pathname
 */
interface AutoBreadcrumbsProps {
  pathname: string;
  labelMap?: Record<string, string>;
  iconMap?: Record<string, ReactNode>;
  className?: string;
  rootLabel?: string;
  rootHref?: Route;
}

export function AutoBreadcrumbs({
  pathname,
  labelMap = {},
  iconMap = {},
  className,
  rootLabel = 'Dashboard',
  rootHref = '/dashboard',
}: AutoBreadcrumbsProps) {
  const segments = pathname.split('/').filter(Boolean);
  const items: BreadcrumbItem[] = [
    { label: rootLabel, href: rootHref, icon: <TailAdminIcon name="home" className="size-4" /> },
  ];

  let currentPath = '';
  for (const segment of segments) {
    currentPath += `/${segment}`;
    const label = labelMap[segment] ?? segment.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const icon = iconMap[segment];
    const isLast = currentPath === pathname;
    items.push({ label, href: isLast ? undefined : (currentPath as Route), icon, disabled: isLast });
  }

  return <TailAdminBreadcrumbs items={items} className={className} />;
}