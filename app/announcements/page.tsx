'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminSelect } from '@/components/tailadmin/Select';
import { TailAdminModal } from '@/components/tailadmin/Modal';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';

const API_BASE = getApiBaseUrl();
interface Announcement { id: string; title: string; content: string; priority: string; is_active: boolean; author_id: string; created_at: string }
interface PaginatedResponse { items: Announcement[]; total: number; page: number; size: number }
const priorityColor = (priority: string) => priority === 'High' ? 'error' : priority === 'Low' ? 'info' : 'warning';

export default function AnnouncementsPage() {
  const { user, token } = useAuth();
  const { hasPermission } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const canManageAnnouncements = hasPermission('manage_announcements');
  const [formData, setFormData] = useState({ title: '', content: '', priority: 'Normal' });
  const fetchAnnouncements = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setError(null);
    try {
      const res = await apiFetch(`${API_BASE}/engagement/announcements`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error(`Announcements could not be loaded (${res.status}).`);
      const data: PaginatedResponse = await res.json();
      setAnnouncements(data.items);
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed to load announcements.'); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { void fetchAnnouncements(); }, [fetchAnnouncements]);
  async function handleSubmit() {
    if (!formData.title.trim() || !formData.content.trim()) { setError('Title and content are required'); return; }
    if (saving) return;
    setSaving(true); setError(null); setSuccess(null);
    try {
      const res = await apiFetch(`${API_BASE}/engagement/announcements`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ title: formData.title, content: formData.content, priority: formData.priority, author_id: user?.id }) });
      if (!res.ok) { const err = await res.json().catch(() => null); throw new Error(err?.detail || 'Failed to create announcement'); }
      setSuccess('Announcement created successfully'); setOpenModal(false); setFormData({ title: '', content: '', priority: 'Normal' }); await fetchAnnouncements();
    } catch (err) { setError(err instanceof Error ? err.message : 'Network error'); }
    finally { setSaving(false); }
  }
  return <div className="p-4 md:p-6">
    <Breadcrumbs />
    <header className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-semibold tracking-tight text-secondary">Announcements &amp; Updates</h1><p className="mt-1 text-sm text-muted">Messages from leadership and HR.</p></div>{canManageAnnouncements && <TailAdminButton onClick={() => setOpenModal(true)}>Post Announcement</TailAdminButton>}</header>
    {error && <div className="mb-4"><ErrorState error={error} onRetry={() => void fetchAnnouncements()} /></div>}
    {success && <div role="status" className="mb-4 rounded-lg border border-success-200 bg-success-50 p-3 text-sm text-success-800">{success}</div>}
    {loading ? <LoadingState label="Loading announcements" /> : announcements.length === 0 ? <TailAdminCard className="p-6"><EmptyState title="No announcements at the moment" description="Check back later for updates." /></TailAdminCard> : <div className="space-y-4">{[...announcements].sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map(announcement => <TailAdminCard key={announcement.id} className="p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><h2 className="text-lg font-semibold text-secondary">{announcement.title}</h2><TailAdminBadge color={priorityColor(announcement.priority)}>{announcement.priority}</TailAdminBadge></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-secondary">{announcement.content}</p><p className="mt-4 text-xs text-muted">Posted {new Date(announcement.created_at).toLocaleString()}</p></TailAdminCard>)}</div>}
    <TailAdminModal open={openModal} onClose={() => setOpenModal(false)} title="Post New Announcement" size="md" footer={<><TailAdminButton variant="outline" disabled={saving} onClick={() => setOpenModal(false)}>Cancel</TailAdminButton><TailAdminButton disabled={saving} onClick={() => void handleSubmit()}>{saving ? 'Posting…' : 'Post Announcement'}</TailAdminButton></>}>
      <div className="space-y-4"><TailAdminInput label="Title" value={formData.title} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(current => ({ ...current, title: e.target.value }))} placeholder="e.g., System Maintenance Notice" required /><div><label htmlFor="announcement-content" className="mb-1.5 block text-sm font-medium text-gray-700">Content<span className="ml-1 text-error-600" aria-hidden="true">*</span></label><textarea id="announcement-content" rows={5} value={formData.content} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(current => ({ ...current, content: e.target.value }))} placeholder="Write your announcement here..." required className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 shadow-theme-xs outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10" /></div><TailAdminSelect label="Priority" value={formData.priority} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData(current => ({ ...current, priority: e.target.value }))}><option value="Low">Low</option><option value="Normal">Normal</option><option value="High">High</option></TailAdminSelect></div>
    </TailAdminModal>
  </div>;
}
