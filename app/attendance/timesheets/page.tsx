'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminModal } from '@/components/tailadmin/Modal';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

const API_BASE = getApiBaseUrl();
interface Timesheet { id: string; employee_id: string; date: string; project_id?: string; task_description: string; hours_worked: number; status: string; approver_id?: string; created_at: string; updated_at: string }
interface PaginatedResponse { items: Timesheet[]; total: number; page: number; size: number }

export default function TimesheetsPage() {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [openModal, setOpenModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState({ date: '', task_description: '', hours_worked: '', project_id: '' });
  const fetchTimesheets = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true);
    try {
      const res = await apiFetch(`${API_BASE}/advanced-attendance/timesheets?page=${page}&size=20`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed to load timesheets');
      const data: PaginatedResponse = await res.json(); setTimesheets(data.items); setTotal(data.total); setError(null);
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed to load timesheets'); }
    finally { setLoading(false); }
  }, [page, token]);
  useEffect(() => { void fetchTimesheets(); }, [fetchTimesheets]);
  async function handleSubmit() {
    if (!formData.date || !formData.task_description || !formData.hours_worked) { setError('Please fill all required fields'); return; }
    const hours = Number.parseFloat(formData.hours_worked);
    if (!Number.isFinite(hours) || hours < 0) { setError('Hours cannot be negative'); return; }
    try {
      const res = await apiFetch(`${API_BASE}/advanced-attendance/timesheets`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ employee_id: user?.id, date: formData.date, task_description: formData.task_description, hours_worked: hours, project_id: formData.project_id || null }) });
      if (!res.ok) { const payload = await res.json().catch(() => ({})); throw new Error(payload.detail || 'Failed to create timesheet'); }
      setSuccess('Timesheet created successfully'); setError(null); setOpenModal(false); setFormData({ date: '', task_description: '', hours_worked: '', project_id: '' }); await fetchTimesheets();
    } catch (err) { setError(err instanceof Error ? err.message : 'Network error'); }
  }
  const totalHours = timesheets.reduce((sum, item) => sum + item.hours_worked, 0);
  const pending = timesheets.filter(item => ['draft', 'pending'].includes(item.status.toLowerCase())).length;
  const pages = Math.max(1, Math.ceil(total / 20));
  const statusColor = (status: string) => ['draft', 'pending'].includes(status.toLowerCase()) ? 'warning' : status.toLowerCase() === 'approved' ? 'success' : status.toLowerCase() === 'rejected' ? 'error' : 'light';

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name="timesheet" className="size-5" /></span><div><h1 className="text-2xl font-semibold tracking-tight text-secondary">Timesheets</h1><p className="mt-1 text-sm text-muted">Log time worked and review submitted entries.</p></div></div><TailAdminButton onClick={() => setOpenModal(true)} startIcon={<TailAdminIcon name="requests" className="size-4" />}>New timesheet</TailAdminButton></header>
    <div className="mb-5 grid gap-4 sm:grid-cols-3">{[{ label: 'Total logs', value: total, icon: 'requests' as const }, { label: 'Hours on this page', value: `${totalHours.toFixed(1)}h`, icon: 'timesheet' as const }, { label: 'Pending approvals on this page', value: pending, icon: 'notifications' as const }].map(stat => <TailAdminCard key={stat.label} className="flex items-center gap-4 p-4"><span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name={stat.icon} className="size-5" /></span><div><p className="text-sm font-medium text-muted">{stat.label}</p><p className="mt-1 text-2xl font-semibold text-secondary">{stat.value}</p></div></TailAdminCard>)}</div>
    {error && <ErrorState error={error} onRetry={() => void fetchTimesheets()} />}{success && <p role="status" className="mb-4 rounded-lg border border-success/20 bg-success/10 px-4 py-3 text-sm text-success">{success}</p>}
    {loading && !timesheets.length ? <LoadingState label="Loading timesheets" /> : timesheets.length === 0 ? <TailAdminCard className="p-6"><EmptyState title="No timesheets found" description="Choose New timesheet to log your hours." /></TailAdminCard> : <TailAdminCard className="overflow-hidden"><div className="overflow-x-auto"><TailAdminTable className="min-w-[800px]"><TailAdminTableHead><TailAdminTableRow>{['Date', 'Task description', 'Project', 'Hours', 'Status'].map(label => <TailAdminTableCell key={label} isHeader>{label}</TailAdminTableCell>)}</TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{timesheets.map(item => <TailAdminTableRow key={item.id} className="hover:bg-canvas"><TailAdminTableCell className="font-medium">{new Date(item.date).toLocaleDateString()}</TailAdminTableCell><TailAdminTableCell className="max-w-xs truncate" title={item.task_description}>{item.task_description}</TailAdminTableCell><TailAdminTableCell>{item.project_id || '—'}</TailAdminTableCell><TailAdminTableCell className="font-medium">{item.hours_worked}h</TailAdminTableCell><TailAdminTableCell><TailAdminBadge color={statusColor(item.status)}>{item.status}</TailAdminBadge></TailAdminTableCell></TailAdminTableRow>)}</TailAdminTableBody></TailAdminTable></div><footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-muted"><span>Showing {Math.min((page - 1) * 20 + 1, total)}–{Math.min(page * 20, total)} of {total}</span><div className="flex items-center gap-2"><TailAdminButton size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(current => current - 1)}>Previous</TailAdminButton><span>Page {page} of {pages}</span><TailAdminButton size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage(current => current + 1)}>Next</TailAdminButton></div></footer></TailAdminCard>}
    <TailAdminModal open={openModal} onClose={() => setOpenModal(false)} title="Log hours" description="Add a new timesheet entry." size="md" footer={<><TailAdminButton variant="outline" onClick={() => setOpenModal(false)}>Cancel</TailAdminButton><TailAdminButton onClick={() => void handleSubmit()}>Create timesheet</TailAdminButton></>}>
      <div className="space-y-4"><TailAdminInput label="Date" type="date" required value={formData.date} onChange={event => setFormData(current => ({ ...current, date: event.target.value }))} /><TailAdminInput label="Project ID (optional)" value={formData.project_id} onChange={event => setFormData(current => ({ ...current, project_id: event.target.value }))} /><div><label htmlFor="timesheet-task" className="mb-1.5 block text-sm font-medium text-gray-700">Task description</label><textarea id="timesheet-task" rows={3} required value={formData.task_description} onChange={event => setFormData(current => ({ ...current, task_description: event.target.value }))} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10" /></div><TailAdminInput label="Hours worked" type="number" min="0" step="0.5" required value={formData.hours_worked} onChange={event => { const value = event.target.value; if (!value.includes('-')) setFormData(current => ({ ...current, hours_worked: value })); }} onKeyDown={event => { if (event.key === '-') event.preventDefault(); }} /></div>
    </TailAdminModal>
  </div>;
}
