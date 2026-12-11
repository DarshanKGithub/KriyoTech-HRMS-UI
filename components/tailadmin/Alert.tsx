'use client';

import type { ReactNode } from 'react';
import clsx from 'clsx';
import { TailAdminButton } from './Button';
import { TailAdminIcon } from './Icon';

/**
 * TailAdmin Alert component - for displaying contextual feedback messages
 * Replaces MUI Alert with TailAdmin styling
 */

export type AlertVariant = 'success' | 'error' | 'warning' | 'info';

const variantStyles: Record<AlertVariant, { bg: string; border: string; text: string; icon: string }> = {
  success: {
    bg: 'bg-success/5',
    border: 'border-success/20',
    text: 'text-success',
    icon: 'check-circle',
  },
  error: {
    bg: 'bg-error/5',
    border: 'border-error/20',
    text: 'text-error',
    icon: 'alert-circle',
  },
  warning: {
    bg: 'bg-warning/5',
    border: 'border-warning/20',
    text: 'text-warning',
    icon: 'alert-triangle',
  },
  info: {
    bg: 'bg-info/5',
    border: 'border-info/20',
    text: 'text-info',
    icon: 'info',
  },
};

interface TailAdminAlertProps {
  children: ReactNode;
  variant?: AlertVariant;
  onClose?: () => void;
  className?: string;
  title?: string;
}

export function TailAdminAlert({
  children,
  variant = 'info',
  onClose,
  className,
  title,
}: TailAdminAlertProps) {
  const styles = variantStyles[variant];

  return (
    <div
      role="alert"
      className={clsx(
        'flex items-start gap-3 rounded-xl border p-4',
        styles.bg,
        styles.border,
        styles.text,
        className,
      )}
    >
      <TailAdminIcon name={styles.icon as any} className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold mb-1">{title}</p>}
        <p className="text-sm leading-5">{children}</p>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className={clsx(
            'shrink-0 rounded-lg p-1.5 transition-colors',
            'hover:bg-black/5 dark:hover:bg-white/5',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          )}
          aria-label="Dismiss"
        >
          <TailAdminIcon name="x" className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}