import { useId, type ReactNode, type SelectHTMLAttributes } from 'react';
import clsx from 'clsx';

export function TailAdminSelect({ label, hint, error, children, className, id, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string; hint?: string; error?: string; children: ReactNode }) {
  const generatedId = useId();
  const selectId = id ?? props.name ?? generatedId;
  const feedbackId = selectId ? `${selectId}-feedback` : undefined;
  return <div className="w-full">
    {label && <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}{props.required && <span className="ml-1 text-error-600" aria-hidden="true">*</span>}</label>}
    <select id={selectId} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? feedbackId : undefined} className={clsx('h-11 w-full rounded-lg border bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90', error ? 'border-error-500' : 'border-gray-300 dark:border-gray-700', className)} {...props}>{children}</select>
    {(error || hint) && <p id={feedbackId} className={clsx('mt-1.5 text-xs', error ? 'text-error-600 dark:text-error-400' : 'text-gray-500 dark:text-gray-400')}>{error || hint}</p>}
  </div>;
}
