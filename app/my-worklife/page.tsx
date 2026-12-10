'use client';

import type { Route } from 'next';
import type { LeaveRequestPublic } from '@/types/api.generated';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { useAuth } from '@/components/auth/AuthContext';
import { apiFetch, buildApiUrl } from '@/lib/apiBase';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon, type TailAdminIconName } from '@/components/tailadmin/Icon';

const quickLinks: { label: string; href: Route; description: string; icon: TailAdminIconName; color: string; bg: string }[] = [
  { label: 'Attendance', href: '/attendance', description: 'Clock in, clock out, and review time.', icon: 'attendance', color: 'text-brand-600', bg: 'bg-brand-50' },
  { label: 'Leaves', href: '/leaves', description: 'Apply for leave and track balances.', icon: 'leave', color: 'text-warning', bg: 'bg-warning/10' },
  { label: 'Engage', href: '/engage', description: 'Catch up on announcements and tickets.', icon: 'campaign', color: 'text-brand-600', bg: 'bg-brand-50' },
  { label: 'To Do', href: '/todo', description: 'Track personal priorities.', icon: 'todo', color: 'text-error', bg: 'bg-error/10' },
  { label: 'Helpdesk', href: '/helpdesk', description: 'Open support requests when needed.', icon: 'helpdesk', color: 'text-info', bg: 'bg-info/10' },
];

export default function MyWorklifePage() {
  const auth = useAuth();
  const user = auth.user;
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequestPublic[]>([]);

  useEffect(() => {
    async function fetchPendingLeaves() {
      if (!user || !auth.token) return;
      let endpoint = '';
      if (user.role === 'Manager') endpoint = '/leave/requests/team?status=pending_all';
      else if (['HR', 'Admin', 'CEO'].includes(user.role)) endpoint = '/leave/requests?status=pending_all';
      else return;
      try {
        const res = await apiFetch(buildApiUrl(endpoint), { headers: { Authorization: `Bearer ${auth.token}` } });
        if (res.ok) { const data = await res.json(); setPendingLeaves(data.items || []); }
      } catch (err) { console.error(err); }
    }
    if (auth.status === 'ready' && auth.token) void fetchPendingLeaves();
  }, [auth.status, auth.token, user]);

  const stats = [
    { label: 'Focus areas', value: String(quickLinks.length), helper: 'Shortcuts and essentials', icon: 'performance' as const, color: 'text-brand-600 bg-brand-50' },
    { label: 'Today', value: new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }), helper: 'Daily view', icon: 'calendar' as const, color: 'text-success bg-success/10' },
    { label: 'Status', value: user?.role || 'Employee', helper: 'Current workspace role', icon: 'profile' as const, color: 'text-warning bg-warning/10' },
  ];

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <div className="mt-3 space-y-5">
      <header><TailAdminBadge color="success">My Worklife</TailAdminBadge><h1 className="mt-3 text-3xl font-semibold tracking-tight text-secondary">Personal workspace</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted">One place for the things you use every day: personal details, attendance, leave, tasks, and support.</p></header>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{stats.map(stat => <TailAdminCard key={stat.label} className="p-5"><span className={`grid size-10 place-items-center rounded-xl ${stat.color}`}><TailAdminIcon name={stat.icon} className="size-5" /></span><p className="mt-4 text-2xl font-semibold text-secondary">{stat.value}</p><p className="mt-1 text-sm font-medium text-secondary">{stat.label}</p><p className="mt-0.5 text-xs text-muted">{stat.helper}</p></TailAdminCard>)}</div>
      <TailAdminCard className="p-4 sm:p-6"><div className="mb-4"><h2 className="text-lg font-semibold text-secondary">Quick actions</h2><p className="mt-1 text-sm text-muted">Shortcuts to the areas employees visit most.</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{quickLinks.map(item => <Link key={item.href} href={item.href} className="group rounded-xl border border-line p-4 transition-colors hover:border-brand-200 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"><div className="flex items-center gap-3"><span className={`grid size-10 place-items-center rounded-lg ${item.bg} ${item.color}`}><TailAdminIcon name={item.icon} className="size-5" /></span><span className="font-semibold text-secondary">{item.label}</span></div><p className="mt-3 text-sm leading-5 text-muted">{item.description}</p></Link>)}</div></TailAdminCard>
      {pendingLeaves.length > 0 && <TailAdminCard className="p-4 sm:p-6"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-secondary">Pending leave requests</h2><p className="mt-1 text-sm text-muted">Leave requests requiring your approval.</p></div><Link href="/leaves?tab=pending" className="inline-flex min-h-10 items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2">Go to approvals</Link></div><ul className="space-y-3">{pendingLeaves.slice(0, 3).map(leave => <li key={leave.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4"><div><p className="font-semibold text-secondary">{leave.employee_name || 'Unknown'}</p><p className="mt-1 text-sm text-muted">{new Date(leave.start_date).toLocaleDateString()} to {new Date(leave.end_date).toLocaleDateString()} ({leave.days_requested} days)</p></div><TailAdminBadge color="warning">Pending</TailAdminBadge></li>)}</ul>{pendingLeaves.length > 3 && <p className="mt-3 text-center text-sm text-muted">And {pendingLeaves.length - 3} more…</p>}</TailAdminCard>}
    </div>
  </div>;
}
