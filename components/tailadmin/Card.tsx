import type { HTMLAttributes } from 'react';
import clsx from 'clsx';

/**
 * KriyoHR panel built from TailAdmin's dashboard card surface patterns.
 * Source: https://github.com/TailAdmin/free-react-tailwind-admin-dashboard
 * License: MIT (see upstream LICENSE.md).
 */
export function TailAdminCard({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={clsx('rounded-xl border border-line bg-white shadow-theme-xs', className)} {...props} />;
}

