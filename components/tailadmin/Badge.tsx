import type { ReactNode } from 'react';
import clsx from 'clsx';

/**
 * TailAdmin Badge adapted to KriyoHR status colors.
 * Source: https://github.com/TailAdmin/free-react-tailwind-admin-dashboard
 * License: MIT (see upstream LICENSE.md).
 */
export type TailAdminBadgeColor = 'primary' | 'success' | 'error' | 'warning' | 'info' | 'light' | 'dark';

export interface TailAdminBadgeProps {
  children: ReactNode;
  color?: TailAdminBadgeColor;
  variant?: 'light' | 'solid';
  size?: 'sm' | 'md';
  className?: string;
}

export function TailAdminBadge({
  children,
  color = 'primary',
  variant = 'light',
  size = 'sm',
  className,
}: TailAdminBadgeProps) {
  const lightColors: Record<TailAdminBadgeColor, string> = {
    primary: 'bg-brand-50 text-brand-700',
    success: 'bg-success/10 text-success',
    error: 'bg-error/10 text-error',
    warning: 'bg-warning/10 text-warning',
    info: 'bg-info/10 text-info',
    light: 'bg-gray-100 text-gray-700',
    dark: 'bg-secondary text-white',
  };
  const solidColors: Record<TailAdminBadgeColor, string> = {
    primary: 'bg-brand-600 text-white',
    success: 'bg-success text-white',
    error: 'bg-error text-white',
    warning: 'bg-warning text-white',
    info: 'bg-info text-white',
    light: 'bg-gray-400 text-white',
    dark: 'bg-secondary text-white',
  };

  return (
    <span className={clsx(
      'inline-flex items-center justify-center gap-1 rounded-full px-2.5 py-0.5 font-medium capitalize',
      size === 'sm' ? 'text-[11px]' : 'text-xs',
      variant === 'light' ? lightColors[color] : solidColors[color],
      className,
    )}>
      {children}
    </span>
  );
}