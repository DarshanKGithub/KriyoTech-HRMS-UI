'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { useAuth } from '@/components/auth/AuthContext';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';

type NotificationItem = { id: string; subject?: string | null; message: string; status: string; created_at: string };
const API_BASE = getApiBaseUrl();
export default function NotificationsPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const unreadCount = useMemo(() => items.filter(item => item.status !== 'Read').length, [items]);
  const load = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setError(null);
    try {
      const response = await apiFetch(`${API_BASE}/notifications/user/me/notifications`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error(`Unable to load notifications (${response.status}).`);
      const payload: unknown = await response.json();
      if (!Array.isArray(payload)) throw new Error('The notifications response was not a list.');
      setItems(payload);
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load notifications.'); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { void load(); }, [load]);
  async function markAsRead(id: string) {
    if (!token) return;
    try {
      const response = await apiFetch(`${API_BASE}/notifications/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status: 'Read' }) });
      if (!response.ok) throw new Error(`Unable to mark notification as read (${response.status}).`);
      setItems(current => current.map(item => item.id === id ? { ...item, status: 'Read' } : item));
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to mark notification as read.'); }
  }
  async function removeNotification(id: string) {
    if (!token) return;
    try {
      const response = await apiFetch(`${API_BASE}/notifications/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error(`Unable to delete notification (${response.status}).`);
      setItems(current => current.filter(item => item.id !== id));
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to delete notification.'); }
  }
  return <div className="p-4 md:p-6">
    <Breadcrumbs />
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-secondary"><TailAdminIcon name="notifications" className="size-6 text-brand-600" />Notifications</h1><TailAdminBadge color="primary">{unreadCount} unread</TailAdminBadge></header>
    {error && <div className="mb-4"><ErrorState error={error} onRetry={() => void load()} /></div>}
    {loading ? <LoadingState label="Loading notifications" /> : items.length === 0 ? <TailAdminCard className="p-6"><EmptyState title="No notifications yet" description="You will see alerts here when new activity happens." /></TailAdminCard> : <ul className="space-y-3">{items.map(item => <li key={item.id}><TailAdminCard className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-start sm:p-5"><div className="min-w-0"><h2 className="font-semibold text-secondary">{item.subject || 'Notification'}</h2><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-secondary">{item.message}</p><p className="mt-2 text-xs text-muted">{new Date(item.created_at).toLocaleString()}</p></div><div className="flex shrink-0 flex-wrap items-center gap-2"><TailAdminBadge color={item.status === 'Read' ? 'primary' : 'warning'}>{item.status}</TailAdminBadge>{item.status !== 'Read' && <TailAdminButton size="sm" variant="outline" startIcon={<TailAdminIcon name="notifications" className="size-4" />} onClick={() => void markAsRead(item.id)}>Mark Read</TailAdminButton>}<TailAdminButton size="sm" variant="outline" className="!text-error-600 hover:!border-error-200 hover:!bg-error-50" startIcon={<TailAdminIcon name="problem" className="size-4" />} onClick={() => void removeNotification(item.id)}>Delete</TailAdminButton></div></TailAdminCard></li>)}</ul>}
  </div>;
}
