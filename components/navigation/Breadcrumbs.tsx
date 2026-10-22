'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { usePathname } from 'next/navigation';
import { Box, Breadcrumbs as MuiBreadcrumbs, Link as MuiLink, Typography, type SxProps, type Theme } from '@mui/material';
import NavigateNext from '@mui/icons-material/NavigateNext';
import { routePolicy } from '@/lib/navigation';

type BreadcrumbItem = { label: string; href?: string };
type Props = { items?: BreadcrumbItem[]; sx?: SxProps<Theme> };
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
  return <Box sx={sx}><MuiBreadcrumbs separator={<NavigateNext fontSize="small" />} aria-label="Breadcrumb" sx={{ mb: 2 }}>
    {crumbs.map((item, index) => index < crumbs.length - 1 && item.href?.startsWith('/') && item.href !== '/admin' ? <MuiLink component={Link} href={item.href as Route} key={item.label} color="text.secondary" underline="hover" variant="body2">{item.label}</MuiLink> : <Typography key={item.label} variant="body2" color={index === crumbs.length - 1 ? 'text.primary' : 'text.secondary'} aria-current={index === crumbs.length - 1 ? 'page' : undefined}>{item.label}</Typography>)}
  </MuiBreadcrumbs></Box>;
}
