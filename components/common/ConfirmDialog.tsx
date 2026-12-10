'use client';
import { useEffect, useId } from 'react';
import { TailAdminButton } from '@/components/tailadmin/Button';

/** Confirmation modal follows TailAdmin's modal surface and button patterns. */
export function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', pending = false, destructive = false, onCancel, onConfirm }: { open: boolean; title: string; description: string; confirmLabel?: string; pending?: boolean; destructive?: boolean; onCancel: () => void; onConfirm: () => void }) {
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !pending) onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, pending, onCancel]);
  if (!open) return null;
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !pending) onCancel(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`} className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-lg dark:border-gray-800 dark:bg-gray-900">
      <h2 id={`${id}-title`} className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>
      <p id={`${id}-description`} className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">{description}</p>
      <div className="mt-6 flex justify-end gap-3">
        <TailAdminButton variant="outline" onClick={onCancel} disabled={pending}>Cancel</TailAdminButton>
        <TailAdminButton className={destructive ? '!bg-error-600 hover:!bg-error-700 focus-visible:!ring-error-500' : ''} onClick={onConfirm} disabled={pending}>{pending ? 'Working…' : confirmLabel}</TailAdminButton>
      </div>
    </section>
  </div>;
}
