'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminModal } from '@/components/tailadmin/Modal';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

const API_BASE_URL = getApiBaseUrl();
type Shift = { id: string; name: string; start_time: string; end_time: string; grace_period_minutes: number; is_active: boolean; created_at: string; updated_at: string };
type ShiftListResponse = { items: Shift[]; total: number; page: number; size: number };

export default function ShiftsPage() {
  const auth = useAuth();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({ name: '', start_time: '09:00', end_time: '18:00', grace_period_minutes: 5 });
  const canManageShifts = hasPermission('manage_shifts');

  const fetchShifts = useCallback(async () => {
    if (!auth.token) { setLoading(false); return; }
    try {
      const response = await apiFetch(`${API_BASE_URL}/shifts?page=1&size=50`, { headers: { Authorization: `Bearer ${auth.token}` } });
      if (!response.ok) throw new Error('Failed to fetch shifts');
      const data: ShiftListResponse = await response.json();
      setShifts(data.items); setError(null);
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed to connect to server'); }
    finally { setLoading(false); }
  }, [auth.token]);
  useEffect(() => {
    if (auth.status === 'ready' && !auth.user) router.push('/login');
    else if (auth.status === 'ready' && auth.token && !canManageShifts) router.push('/attendance');
    else if (auth.status === 'ready' && auth.token && canManageShifts) void fetchShifts();
    else if (auth.status === 'ready') setLoading(false);
  }, [auth.status, auth.user, auth.token, canManageShifts, fetchShifts, router]);

  async function handleCreateShift() {
    if (!auth.token) return;
    setCreating(true); setError(null);
    try {
      const response = await apiFetch(`${API_BASE_URL}/shifts`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` }, body: JSON.stringify(formData) });
      if (!response.ok) { const payload = await response.json().catch(() => ({})); throw new Error(payload.detail || 'Failed to create shift'); }
      const newShift: Shift = await response.json();
      setShifts(current => [...current, newShift]); setSuccess('Shift created successfully!'); setOpenDialog(false); setFormData({ name: '', start_time: '09:00', end_time: '18:00', grace_period_minutes: 5 });
      window.setTimeout(() => setSuccess(null), 3000);
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed to connect to server'); }
    finally { setCreating(false); }
  }
  function formatTime(timeString: string) {
    if (!timeString) return '';
    return timeString.includes('T') ? new Date(timeString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : timeString;
  }

  if (auth.status === 'loading' || loading) return <div className="p-4 md:p-6"><LoadingState label="Loading shifts" /></div>;
  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5 flex flex-wrap items-center justify-between gap-4"><div><p className="mb-1 flex items-center gap-2 text-sm font-medium text-brand-600"><TailAdminIcon name="overtime" className="size-4" />Shift management</p><h1 className="text-2xl font-semibold tracking-tight text-secondary">Manage shifts</h1><p className="mt-1 text-sm text-muted">Create and manage work shifts for your organization.</p></div><TailAdminButton onClick={() => setOpenDialog(true)} startIcon={<TailAdminIcon name="services" className="size-4" />}>Create shift</TailAdminButton></header>
    {error && <ErrorState error={error} onRetry={() => void fetchShifts()} />}
    {success && <p role="status" className="mb-4 rounded-lg border border-success/20 bg-success/10 px-4 py-3 text-sm text-success">{success}</p>}
    <TailAdminCard className="overflow-hidden">{shifts.length ? <div className="overflow-x-auto"><TailAdminTable className="min-w-[720px]"><TailAdminTableHead><TailAdminTableRow>{['Shift name', 'Start time', 'End time', 'Grace period', 'Status'].map(label => <TailAdminTableCell key={label} isHeader>{label}</TailAdminTableCell>)}</TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{shifts.map(shift => <TailAdminTableRow key={shift.id} className="hover:bg-canvas"><TailAdminTableCell className="font-medium text-secondary">{shift.name}</TailAdminTableCell><TailAdminTableCell>{formatTime(shift.start_time)}</TailAdminTableCell><TailAdminTableCell>{formatTime(shift.end_time)}</TailAdminTableCell><TailAdminTableCell>{shift.grace_period_minutes} min</TailAdminTableCell><TailAdminTableCell><TailAdminBadge color={shift.is_active ? 'success' : 'light'}>{shift.is_active ? 'Active' : 'Inactive'}</TailAdminBadge></TailAdminTableCell></TailAdminTableRow>)}</TailAdminTableBody></TailAdminTable></div> : <EmptyState title="No shifts created yet" description="Create your first shift to get started." />}</TailAdminCard>
    <TailAdminModal open={openDialog} onClose={() => setOpenDialog(false)} title="Create new shift" description="Set the work hours and grace period for this shift." size="md" footer={<><TailAdminButton variant="outline" onClick={() => setOpenDialog(false)}>Cancel</TailAdminButton><TailAdminButton onClick={() => void handleCreateShift()} disabled={!formData.name || creating}>{creating ? 'Creating…' : 'Create'}</TailAdminButton></>}>
      <div className="space-y-4"><TailAdminInput label="Shift name" required value={formData.name} onChange={event => setFormData(current => ({ ...current, name: event.target.value }))} placeholder="e.g., Morning Shift" /><TailAdminInput label="Start time" type="time" value={formData.start_time} onChange={event => setFormData(current => ({ ...current, start_time: event.target.value }))} /><TailAdminInput label="End time" type="time" value={formData.end_time} onChange={event => setFormData(current => ({ ...current, end_time: event.target.value }))} /><TailAdminInput label="Grace period (minutes)" type="number" min="0" value={formData.grace_period_minutes} onChange={event => setFormData(current => ({ ...current, grace_period_minutes: Number.parseInt(event.target.value, 10) || 0 }))} /></div>
    </TailAdminModal>
  </div>;
}
