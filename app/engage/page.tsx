'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { useAuth } from '@/components/auth/AuthContext';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { ErrorState, EmptyState, LoadingState } from '@/components/common/States';

const API_BASE = getApiBaseUrl();
type Announcement = { id: string; title: string; content: string; priority: string; created_at: string };
type Ticket = { id: string; subject: string; category: string; status: string; created_at: string };
type EngagementList<T> = { items: T[] };
const color = (value: string): 'success' | 'error' | 'warning' | 'info' | 'primary' => {
  const status = value.toLowerCase();
  if (['resolved', 'closed', 'low'].includes(status)) return 'success';
  if (['high', 'critical'].includes(status)) return 'error';
  if (['open', 'normal', 'submitted'].includes(status)) return 'warning';
  if (['investigating', 'in progress'].includes(status)) return 'info';
  return 'primary';
};
const quickActions = [{ href: '/announcements', label: 'Read announcements' }, { href: '/helpdesk', label: 'Open helpdesk' }, { href: '/todo', label: 'Manage my tasks' }] as const;

export default function EngagePage() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const load = useCallback(async (signal?: AbortSignal) => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setError(null);
    const [announcementsRes, ticketsRes] = await Promise.allSettled([
      apiFetch(`${API_BASE}/engagement/announcements?page=1&size=5`, { headers: { Authorization: `Bearer ${token}` }, signal }),
      apiFetch(`${API_BASE}/engagement/tickets?page=1&size=5`, { headers: { Authorization: `Bearer ${token}` }, signal }),
    ]);
    if (signal?.aborted) return;
    const errors: string[] = [];
    if (announcementsRes.status === 'fulfilled' && announcementsRes.value.ok) {
      try { const data: EngagementList<Announcement> = await announcementsRes.value.json(); setAnnouncements(data.items || []); }
      catch { setAnnouncements([]); errors.push('Unable to read announcements.'); }
    } else { setAnnouncements([]); errors.push(announcementsRes.status === 'rejected' ? (announcementsRes.reason instanceof Error ? announcementsRes.reason.message : 'Unable to load announcements.') : `Announcements could not be loaded (${announcementsRes.value.status}).`); }
    if (ticketsRes.status === 'fulfilled' && ticketsRes.value.ok) {
      try { const data: EngagementList<Ticket> = await ticketsRes.value.json(); setTickets(data.items || []); }
      catch { setTickets([]); errors.push('Unable to read tickets.'); }
    } else { setTickets([]); errors.push(ticketsRes.status === 'rejected' ? (ticketsRes.reason instanceof Error ? ticketsRes.reason.message : 'Unable to load tickets.') : `Tickets could not be loaded (${ticketsRes.value.status}).`); }
    setError(errors.length ? errors.join(' ') : null);
    setLoading(false);
  }, [token]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);
  const stats = useMemo(() => [
    { label: 'Announcements', value: announcements.length, icon: 'campaign' as const },
    { label: 'Tickets', value: tickets.length, icon: 'tickets' as const },
    { label: 'Open focus', value: tickets.filter(ticket => !['Resolved', 'Closed'].includes(ticket.status)).length, icon: 'goals' as const },
  ], [announcements, tickets]);
  return <div className="p-4 md:p-6">
    <Breadcrumbs />
    <header className="mb-6"><TailAdminBadge color="primary">Engage</TailAdminBadge><h1 className="mt-2 text-2xl font-semibold tracking-tight text-secondary">Engagement hub</h1><p className="mt-1 max-w-3xl text-sm leading-6 text-muted">Keep up with announcements, support tickets, and the latest workplace updates from a single place.</p></header>
    {error && <div className="mb-5"><ErrorState error={error} onRetry={() => void load()} /></div>}
    <div className="mb-6 grid gap-4 md:grid-cols-3">{stats.map(item => <TailAdminCard key={item.label} className="flex items-center gap-4 p-5"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name={item.icon} className="size-5" /></span><div><p className="text-xs font-semibold uppercase tracking-wide text-muted">{item.label}</p><p className="mt-1 text-2xl font-semibold text-secondary">{loading ? '—' : item.value}</p></div></TailAdminCard>)}</div>
    <div className="grid gap-5 lg:grid-cols-5">
      <TailAdminCard className="p-5 sm:p-6 lg:col-span-3"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-secondary">Announcements</h2><p className="mt-1 text-sm text-muted">Latest messages from leadership and HR.</p></div><Link href="/announcements" className="inline-flex min-h-10 items-center rounded-lg border border-line bg-white px-3 text-sm font-medium text-brand-700 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">Open full feed</Link></div>
        {loading ? <LoadingState label="Loading announcements" /> : announcements.length ? <ul className="space-y-3">{announcements.map(item => <li key={item.id} className="rounded-xl border border-line bg-canvas p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold text-secondary">{item.title}</h3><p className="mt-1 text-xs text-muted">{new Date(item.created_at).toLocaleString()}</p></div><TailAdminBadge color={color(item.priority)}>{item.priority}</TailAdminBadge></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-secondary">{item.content}</p></li>)}</ul> : <EmptyState title="No announcements available yet" />}
      </TailAdminCard>
      <div className="space-y-5 lg:col-span-2"><TailAdminCard className="p-5 sm:p-6"><div className="mb-4"><h2 className="text-lg font-semibold text-secondary">My tickets</h2><p className="mt-1 text-sm text-muted">Track support requests and work items.</p></div>
        {loading ? <LoadingState label="Loading tickets" /> : tickets.length ? <ul className="divide-y divide-line">{tickets.map(ticket => <li key={ticket.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"><div className="min-w-0"><p className="truncate text-sm font-semibold text-secondary">{ticket.subject}</p><p className="mt-1 text-xs text-muted">{ticket.category} · {new Date(ticket.created_at).toLocaleDateString()}</p></div><TailAdminBadge color={color(ticket.status)}>{ticket.status}</TailAdminBadge></li>)}</ul> : <EmptyState title="No tickets submitted yet" />}
      </TailAdminCard>
      <TailAdminCard className="bg-brand-600 p-5 text-white sm:p-6"><h2 className="text-lg font-semibold">Quick actions</h2><p className="mt-1 text-sm text-white/80">Jump into the spaces employees use most.</p><div className="mt-4 space-y-2">{quickActions.map(({ href, label }) => <Link key={href} href={href} className="flex min-h-11 items-center justify-between rounded-lg bg-white/15 px-3 text-sm font-semibold text-white hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">{label}<span aria-hidden="true">›</span></Link>)}</div></TailAdminCard></div>
    </div>
  </div>;
}
