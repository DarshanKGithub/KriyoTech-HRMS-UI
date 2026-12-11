import type { HTMLAttributes, ReactNode, ThHTMLAttributes, TdHTMLAttributes } from 'react';
import clsx from 'clsx';

/**
 * TailAdmin's composable table primitives adapted for the existing KriyoHR data.
 * Source: https://github.com/TailAdmin/free-react-tailwind-admin-dashboard
 * License: MIT (see upstream LICENSE.md).
 */
export type TailAdminTableProps = HTMLAttributes<HTMLTableElement>;

export function TailAdminTable({ className, ...props }: TailAdminTableProps) {
  return <table className={clsx('min-w-full border-separate border-spacing-0 text-left text-sm', className)} {...props} />;
}

export type TailAdminTableHeadProps = HTMLAttributes<HTMLTableSectionElement>;

export function TailAdminTableHead({ className, ...props }: TailAdminTableHeadProps) {
  return <thead className={className} {...props} />;
}

export type TailAdminTableBodyProps = HTMLAttributes<HTMLTableSectionElement>;

export function TailAdminTableBody({ className, ...props }: TailAdminTableBodyProps) {
  return <tbody className={className} {...props} />;
}

export type TailAdminTableRowProps = HTMLAttributes<HTMLTableRowElement>;

export function TailAdminTableRow({ className, ...props }: TailAdminTableRowProps) {
  return <tr className={clsx('border-b border-line last:[&>td]:border-b-0', className)} {...props} />;
}

export type TailAdminTableCellProps = {
  children?: ReactNode;
  isHeader?: boolean;
  className?: string;
  scope?: 'col' | 'row' | 'colgroup' | 'rowgroup';
} & ThHTMLAttributes<HTMLTableCellElement> & TdHTMLAttributes<HTMLTableCellElement>;

export function TailAdminTableCell({
  children,
  isHeader = false,
  className,
  scope,
  ...props
}: TailAdminTableCellProps) {
  const classes = clsx(
    isHeader
      ? 'border-b border-line bg-canvas px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-muted'
      : 'border-b border-line px-4 py-3 text-sm text-secondary',
    className,
  );
  return isHeader
    ? <th scope={scope ?? 'col'} className={classes} {...props}>{children}</th>
    : <td className={classes} {...props}>{children}</td>;
}