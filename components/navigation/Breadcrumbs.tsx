'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { usePathname } from 'next/navigation';
import { routePolicy } from '@/lib/navigation';

type BreadcrumbItem = { label: string; href?: string };
type Props = { items?: BreadcrumbItem[]; sx?: { mb?: number } };
export default function Breadcrumbs({ items, sx }: Props) {
  const pathname = usePathname() ?? '/';
  const policy = routePolicy(pathname);
  if (pathname === '/dashboard') return null;
  const current: BreadcrumbItem[] = items ?? (policy ? [
    { label: policy.section },
    { label: policy.label, href: pathname === policy.href ? undefined : policy.href },
    ...(pathname !== policy.href ? [{ label: pathname.endsWith('/create') || pathname.endsWith('/new') ? 'Create' : 'Details' }] : []),
  ] : []);
  const crumbs = [{ label: 'Home', href: '/dashboard' }, ...current];
  return <nav aria-label="Breadcrumb" style={{ marginBottom: sx?.mb ? `${sx.mb * 8}px` : undefined }} className="mb-4 min-w-0">
    <ol className="flex flex-wrap items-center gap-2 text-sm">
      {crumbs.map((item, index) => <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-2">
        {index < crumbs.length - 1 && item.href?.startsWith('/') && item.href !== '/admin' ? <Link href={item.href as Route} className="truncate text-gray-500 transition hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-gray-400">{item.label}</Link> : <span className={index === crumbs.length - 1 ? 'truncate font-medium text-gray-900 dark:text-white' : 'truncate text-gray-500 dark:text-gray-400'} aria-current={index === crumbs.length - 1 ? 'page' : undefined}>{item.label}</span>}
        {index < crumbs.length - 1 && <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 shrink-0 text-gray-400"><path d="m7.5 4 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      </li>)}
    </ol>
  </nav>;
}
