import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

/**
 * KriyoHR panel built from TailAdmin's dashboard card surface patterns.
 * Source: https://github.com/TailAdmin/free-react-tailwind-admin-dashboard
 * License: MIT (see upstream LICENSE.md).
 */
export interface TailAdminCardProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  hover?: boolean;
}

export function TailAdminCard({
  className,
  children,
  header,
  footer,
  hover = false,
  ...props
}: TailAdminCardProps) {
  return (
    <div className={clsx('rounded-xl border border-line bg-white dark:bg-gray-900 shadow-theme-xs', hover && 'hover:shadow-theme-lg transition-shadow', className)} {...props}>
      {header && <div className="px-5 py-4 border-b border-line">{header}</div>}
      <div className="p-5">{children}</div>
      {footer && <div className="px-5 py-4 border-t border-line bg-canvas">{footer}</div>}
    </div>
  );
}