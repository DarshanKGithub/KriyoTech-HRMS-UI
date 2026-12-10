'use client';

/**
 * TailAdmin Button adapted for KriyoHR.
 * Source: https://github.com/TailAdmin/free-react-tailwind-admin-dashboard
 * License: MIT (see upstream LICENSE.md).
 */
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  size?: 'sm' | 'md';
  variant?: 'primary' | 'outline';
  startIcon?: ReactNode;
  endIcon?: ReactNode;
};

export function TailAdminButton({
  children,
  size = 'md',
  variant = 'primary',
  startIcon,
  endIcon,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(
        'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm',
        variant === 'primary'
          ? 'bg-brand-600 text-white shadow-theme-xs hover:bg-brand-700 disabled:bg-brand-300'
          : 'border border-line bg-white text-secondary hover:bg-canvas',
        className,
      )}
      {...props}
    >
      {startIcon && <span className="flex items-center" aria-hidden="true">{startIcon}</span>}
      {children}
      {endIcon && <span className="flex items-center" aria-hidden="true">{endIcon}</span>}
    </button>
  );
}

