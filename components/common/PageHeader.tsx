import type { ReactNode } from 'react';

/**
 * TailAdmin page heading hierarchy adapted for KriyoHR routes.
 * Keeps the existing title, description, eyebrow, and action API.
 */
export function PageHeader({ title, description, action, eyebrow }: { title: string; description?: string; action?: ReactNode; eyebrow?: string }) {
  return (
    <header className="mb-6 flex flex-col gap-4 pt-1 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
          {eyebrow || 'Your KriyoHR workspace'}
        </p>
        <h1 className="text-2xl font-semibold leading-tight tracking-tight text-secondary md:text-[28px]">
          {title}
        </h1>
        {description && <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </header>
  );
}
