'use client';

/**
 * TailAdmin Button adapted for KriyoHR.
 * Source: https://github.com/TailAdmin/free-react-tailwind-admin-dashboard
 * License: MIT (see upstream LICENSE.md).
 */
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

export interface TailAdminButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md';
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
}

export function TailAdminButton({
  children,
  size = 'md',
  variant = 'primary',
  startIcon,
  endIcon,
  className,
  type = 'button',
  loading = false,
  fullWidth = false,
  disabled,
  ...props
}: TailAdminButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={clsx(
        'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        fullWidth && 'w-full',
        size === 'sm' ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm',
        variant === 'primary'
          ? 'bg-brand-600 text-white shadow-theme-xs hover:bg-brand-700 disabled:bg-brand-300'
          : variant === 'outline'
            ? 'border border-line bg-white text-secondary hover:bg-canvas'
            : variant === 'ghost'
              ? 'text-secondary hover:bg-canvas'
              : 'border border-error/30 bg-error/5 text-error hover:bg-error/10',
        className,
      )}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin size-4"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {!loading && startIcon && <span className="flex items-center" aria-hidden="true">{startIcon}</span>}
      {children}
      {!loading && endIcon && <span className="flex items-center" aria-hidden="true">{endIcon}</span>}
    </button>
  );
}