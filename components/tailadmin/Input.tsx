import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';

/** TailAdmin form input styling, with labels and feedback for accessible app forms. */
export interface TailAdminInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
}

export function TailAdminInput({
  label,
  hint,
  error,
  leading,
  trailing,
  className,
  id,
  ...props
}: TailAdminInputProps) {
  const generatedId = useId();
  const inputId = id ?? props.name ?? generatedId;
  const feedbackId = inputId ? `${inputId}-feedback` : undefined;
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
          {props.required && <span className="ml-1 text-error-600" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="relative">
        {leading && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            {leading}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? feedbackId : undefined}
          className={clsx(
            'h-11 w-full rounded-lg border bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800',
            leading && 'pl-10',
            trailing && 'pr-11',
            error ? 'border-error-500 focus:border-error-500 focus:ring-error-500/10' : 'border-gray-300 dark:border-gray-700',
            className
          )}
          {...props}
        />
        {trailing && <span className="absolute inset-y-0 right-0 flex items-center pr-2">{trailing}</span>}
      </div>
      {(error || hint) && (
        <p
          id={feedbackId}
          className={clsx('mt-1.5 text-xs', error ? 'text-error-600 dark:text-error-400' : 'text-gray-500 dark:text-gray-400')}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}