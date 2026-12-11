import Link from 'next/link';
import type { Route } from 'next';
import type { ReactNode } from 'react';
import clsx from 'clsx';

/**
 * TailAdmin sidebar menu item adapted for KriyoHR's permission-filtered navigation.
 * Layout pattern based on TailAdmin's AppSidebar menu-item-active/inactive styles.
 */
export interface TailAdminSidebarItemProps {
  href: Route;
  label: string;
  icon: ReactNode;
  selected: boolean;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function TailAdminSidebarItem({
  href,
  label,
  icon,
  selected,
  collapsed = false,
  onNavigate,
}: TailAdminSidebarItemProps) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-label={label}
      aria-current={selected ? 'page' : undefined}
      className={clsx(
        'group flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset',
        collapsed && 'justify-center px-2',
        selected
          ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300'
          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-white',
      )}
    >
      <span className={clsx('flex shrink-0 items-center justify-center [&>svg]:h-5 [&>svg]:w-5', selected ? 'text-brand-600 dark:text-brand-300' : 'text-gray-500 group-hover:text-gray-800 dark:text-gray-400 dark:group-hover:text-gray-200')}>
        {icon}
      </span>
      <span className={collapsed ? 'sr-only' : 'truncate'}>{label}</span>
    </Link>
  );
}