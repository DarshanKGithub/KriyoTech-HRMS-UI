'use client';

import { useState } from 'react';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { useAuth } from '@/components/auth/AuthContext';
import { ErrorState } from '@/components/common/States';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { TailAdminInput } from '@/components/tailadmin/Input';

const API_BASE = getApiBaseUrl();

export default function RostersPage() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [rosterForm, setRosterForm] = useState({ name: '', start_date: '', end_date: '' });
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateRoster() {
    if (!rosterForm.name || !rosterForm.start_date || !rosterForm.end_date) { setError('Please fill all fields'); return; }
    setLoading(true); setError(null); setSuccess(null);
    try {
      const res = await apiFetch(`${API_BASE}/advanced-attendance/rosters`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(rosterForm) });
      if (res.ok) { setSuccess('Roster created successfully!'); setRosterForm({ name: '', start_date: '', end_date: '' }); }
      else { const payload = await res.json().catch(() => ({})); setError(payload.detail || 'Failed to create roster'); }
    } catch { setError('Network error'); }
    finally { setLoading(false); }
  }

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5"><TailAdminBadge color="primary">Attendance</TailAdminBadge><h1 className="mt-3 text-2xl font-semibold tracking-tight text-secondary">Shift Roster Management</h1><p className="mt-1 text-sm text-muted">Create and organize work schedule blocks for your team.</p></header>
    <div className="grid gap-5 lg:grid-cols-3">
      <TailAdminCard className="flex flex-col items-center justify-center p-6 text-center lg:col-span-1"><span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600"><TailAdminIcon name="calendar" className="size-7" /></span><h2 className="mt-4 text-lg font-semibold text-secondary">Organize your team</h2><p className="mt-2 text-sm leading-6 text-muted">Create distinct shift schedules and manage employee working hours.</p></TailAdminCard>
      <TailAdminCard className="p-5 sm:p-6 lg:col-span-2"><h2 className="text-lg font-semibold text-secondary">Create new roster</h2><p className="mt-1 text-sm text-muted">Define a new shift roster block.</p>{error && <div className="mt-4"><ErrorState error={error} /></div>}{success && <p role="status" className="mt-4 rounded-lg border border-success/20 bg-success/10 px-4 py-3 text-sm text-success">{success}</p>}<div className="mt-5 space-y-4"><TailAdminInput label="Roster name" required value={rosterForm.name} onChange={event => setRosterForm(current => ({ ...current, name: event.target.value }))} placeholder="e.g. Q3 Night Shifts" /><div className="grid gap-4 sm:grid-cols-2"><TailAdminInput label="Start date" type="date" required value={rosterForm.start_date} onChange={event => setRosterForm(current => ({ ...current, start_date: event.target.value }))} /><TailAdminInput label="End date" type="date" required value={rosterForm.end_date} onChange={event => setRosterForm(current => ({ ...current, end_date: event.target.value }))} /></div><TailAdminButton onClick={() => void handleCreateRoster()} disabled={loading}>{loading ? 'Creating…' : 'Create roster'}</TailAdminButton></div></TailAdminCard>
    </div>
  </div>;
}
