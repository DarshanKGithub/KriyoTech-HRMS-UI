'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';
import { TailAdminBadge } from './Badge';

/**
 * TailAdmin AppHeader pattern adapted to KriyoHR's real session and route data.
 * Upstream: https://github.com/TailAdmin/free-react-tailwind-admin-dashboard
 * License: MIT (see ./LICENSE.md).
 */
export interface TailAdminAppHeaderProps {
  title: string;
  subtitle: string;
  userName: string;
  userRole: string;
  avatarUrl?: string;
  initials: string;
  unreadCount?: number;
  notificationsUnavailable?: boolean;
  profileOpen: boolean;
  onOpenNavigation: () => void;
  onCollapseSidebar: () => void;
  onOpenNotifications: () => void;
  onToggleProfile: () => void;
  profileMenu: ReactNode;
}

export function TailAdminAppHeader({
  title,
  subtitle,
  userName,
  userRole,
  avatarUrl,
  initials,
  unreadCount,
  notificationsUnavailable,
  profileOpen,
  onOpenNavigation,
  onCollapseSidebar,
  onOpenNotifications,
  onToggleProfile,
  profileMenu,
}: TailAdminAppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6">
      <div className="mx-auto flex min-h-[64px] max-w-[1560px] items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900 sm:px-4">
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-gray-300 dark:hover:bg-white/5 lg:hidden"
            aria-label="Open navigation"
            onClick={onOpenNavigation}
          >
            <svg viewBox="0 0 20 20" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.7">
              <path d="M3 5h14M3 10h14M3 15h14" />
            </svg>
          </button>
          <button
            type="button"
            className="hidden rounded-lg p-2 text-gray-600 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-gray-300 dark:hover:bg-white/5 lg:inline-flex"
            aria-label="Collapse or expand sidebar"
            onClick={onCollapseSidebar}
          >
            <svg viewBox="0 0 20 20" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.7">
              <rect x="2.5" y="3" width="15" height="14" rx="2" />
              <path d="M7 3v14" />
            </svg>
          </button>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{title}</p>
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>
        </div>
        <button
          type="button"
          aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
          title={notificationsUnavailable ? 'Notifications unavailable' : 'Notifications'}
          onClick={onOpenNotifications}
          className="relative inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-gray-300 dark:hover:bg-white/5"
        >
          <svg viewBox="0 0 20 20" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M15.5 7.5a5.5 5.5 0 0 0-11 0c0 6-2 6-2 7h15c0-1-2-1-2-7ZM8 17h4" />
          </svg>
          <span className="hidden sm:inline">Notifications</span>
          {Boolean(unreadCount) && <TailAdminBadge color="error" className="!px-1.5">{unreadCount}</TailAdminBadge>}
        </button>
        <div className="relative">
          <button
            type="button"
            onClick={onToggleProfile}
            aria-haspopup="menu"
            aria-expanded={profileOpen}
            aria-label="Open account menu"
            className="flex min-h-10 items-center gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:hover:bg-white/5"
          >
            <span className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-brand-50 text-xs font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
              {avatarUrl ? <Image src={avatarUrl} alt="" width={36} height={36} unoptimized className="size-full object-cover" /> : initials}
            </span>
            <span className="hidden min-w-0 md:block">
              <span className="block max-w-40 truncate text-xs font-semibold text-gray-800 dark:text-white/90">{userName}</span>
              <span className="block text-[11px] text-gray-500 dark:text-gray-400">{userRole}</span>
            </span>
            <svg viewBox="0 0 20 20" fill="none" className="hidden size-4 text-gray-400 md:block" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="m5 7.5 5 5 5-5" />
            </svg>
          </button>
          {profileOpen && (
            <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border border-gray-200 bg-white p-1.5 shadow-theme-lg dark:border-gray-800 dark:bg-gray-900">
              {profileMenu}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}