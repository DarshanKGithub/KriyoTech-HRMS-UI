import type { HTMLAttributes, ReactNode, ThHTMLAttributes, TdHTMLAttributes } from 'react';
import clsx from 'clsx';

/**
 * TailAdmin's composable table primitives adapted for the existing KriyoHR data.
 * Source: https://github.com/TailAdmin/free-react-tailwind-admin-dashboard
 * License: MIT (see upstream LICENSE.md).
 */
export function TailAdminTable({ className, ...props }: HTMLAttributes<HTMLTableElement>) {
  return <table className={clsx('min-w-full border-separate border-spacing-0 text-left text-sm', className)} {...props} />;
}

export function TailAdminTableHead({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={className} {...props} />;
}

export function TailAdminTableBody({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={className} {...props} />;
}

export function TailAdminTableRow({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={clsx('border-b border-line last:[&>td]:border-b-0', className)} {...props} />;
}

export function TailAdminTableCell({
  children,
  isHeader = false,
  className,
  ...props
}: { children?: ReactNode; isHeader?: boolean; className?: string } & (
  ThHTMLAttributes<HTMLTableCellElement> | TdHTMLAttributes<HTMLTableCellElement>
)) {
  const classes = clsx(
    isHeader
      ? 'border-b border-line bg-canvas px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-muted'
      : 'border-b border-line px-4 py-3 text-sm text-secondary',
    className,
  );
  return isHeader
    ? <th scope="col" className={classes} {...props as ThHTMLAttributes<HTMLTableCellElement>}>{children}</th>
    : <td className={classes} {...props as TdHTMLAttributes<HTMLTableCellElement>}>{children}</td>;
}

