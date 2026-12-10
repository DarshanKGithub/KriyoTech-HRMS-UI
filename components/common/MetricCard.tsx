import type { ReactNode } from 'react';
import { TailAdminCard } from '@/components/tailadmin/Card';

export function MetricCard({ title, value, description, icon, loading }: { title: string; value: string | number | null | undefined; description?: string; icon?: ReactNode; loading?: boolean }) {
  return (
    <TailAdminCard className="h-full p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">{title}</p>
          {loading
            ? <div role="status" aria-label={`Loading ${title}`} className="mt-3 h-10 w-24 rounded-md bg-canvas" />
            : <p className="mt-3 text-3xl font-semibold leading-none tracking-tight text-secondary tabular-nums">{value ?? 'Unavailable'}</p>}
        </div>
        <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
          {icon ?? <span className="h-2 w-2 rounded-full bg-brand-600" />}
        </span>
      </div>
      {description && <p className="mt-4 border-t border-line pt-3 text-xs leading-5 text-muted">{description}</p>}
    </TailAdminCard>
  );
}
