'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

interface SaaSShellProps { children: ReactNode; title?: string; subtitle?: string }

export function SaaSShell({ children, title = 'KriyoHR', subtitle = 'Where Workforce Meets Insight' }: SaaSShellProps) {
  const pathname = usePathname();
  const isProtectedDashboardRoute = pathname?.startsWith('/dashboard') ?? false;
  const isAuthRoute = ['/login', '/forgot-password', '/reset-password', '/accept-invitation'].some((route) => pathname?.startsWith(route));
  if (isProtectedDashboardRoute || isAuthRoute) return <>{children}</>;
  return <main className="min-h-screen w-full bg-canvas py-6 dark:bg-gray-950 md:py-10">
    <div className="mx-auto max-w-screen-2xl space-y-8 px-4 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl"><span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">SaaS Workspace</span><h1 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 dark:text-white md:text-3xl">{title}</h1><p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p></div>
        <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8"><path d="M3 19V5m0 14h18M7 15l4-4 3 2 5-6"/><path d="M15 7h4v4"/></svg></span>
      </header>
      <div className="w-full">{children}</div>
    </div>
  </main>;
}
export default SaaSShell;
