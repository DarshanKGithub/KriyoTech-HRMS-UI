'use client';
import type { ReactNode } from 'react';
import { getErrorMessage } from '@/lib/api';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';

export function EmptyState({ title = 'Nothing here yet', description, action }: { title?: string; description?: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center px-4 py-12 text-center">
    <span aria-hidden="true" className="mb-4 grid size-12 place-items-center rounded-full bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-300"><svg viewBox="0 0 24 24" fill="none" className="size-6" stroke="currentColor" strokeWidth="1.7"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Z"/><path d="M8 9h8M8 13h8M8 17h4"/></svg></span>
    <h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
    {description && <p className="mt-1 max-w-md text-sm text-gray-500 dark:text-gray-400">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>;
}
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return <div role="alert" className="my-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-300"><span>{getErrorMessage(error)}</span>{onRetry && <TailAdminButton size="sm" variant="outline" onClick={onRetry}>Retry</TailAdminButton>}</div>;
}
export function LoadingState({ label = 'Loading workspace' }: { label?: string }) {
  return <TailAdminCard role="status" aria-label={label} className="animate-pulse space-y-4 p-5"><span className="sr-only">{label}</span><div className="h-4 w-1/3 rounded bg-gray-100 dark:bg-gray-800"/><div className="h-28 rounded-lg bg-gray-100 dark:bg-gray-800"/><div className="h-44 rounded-lg bg-gray-100 dark:bg-gray-800"/></TailAdminCard>;
}
export function PermissionDenied({ description = 'Your role does not have access to this page. Contact your organization administrator if you need access.' }: { description?: string }) {
  return <div role="status" className="my-3 flex gap-3 rounded-xl border border-warning-200 bg-warning-50 p-4 text-sm text-warning-800 dark:border-warning-500/30 dark:bg-warning-500/10 dark:text-warning-200"><span aria-hidden="true">🔒</span><div><p className="font-semibold">Access restricted</p><p className="mt-1">{description}</p></div></div>;
}
