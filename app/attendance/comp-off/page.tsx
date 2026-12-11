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
interface CompOffRequest { id: string; employee_id: string; worked_date: string; reason?: string; leave_balance_id?: string; status: string; approver_id?: string; created_at: string; updated_at: string }
interface PaginatedResponse { items: CompOffRequest[]; total: number; page: number; size: number }

export default function CompOffPage() {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<CompOffRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [openModal, setOpenModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [approving, setApproving] = useState<string | null>(null);
  const [formData, setFormData] = useState({ worked_date: '', reason: '' });

  const fetchCompOffRequests = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true);
    try {
      const res = await apiFetch(`${API_BASE}/advanced-attendance/comp-off-requests?page=${page}&size=20`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed to load comp-off requests');
      const data: PaginatedResponse = await res.json();
      setRequests(data.items); setTotal(data.total); setError(null);
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed to load comp-off requests'); }
    finally { setLoading(false); }
  }, [page, token]);
  useEffect(() => { void fetchCompOffRequests(); }, [fetchCompOffRequests]);

  async function handleSubmit() {
    if (!formData.worked_date) { setError('Please select a date'); return; }
    try {
      const res = await apiFetch(`${API_BASE}/advanced-attendance/comp-off-requests`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ employee_id: user?.id, worked_date: formData.worked_date, reason: formData.reason || null }),
      });
      if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.detail || 'Failed to create request'); }
      setSuccess('Comp-off request created'); setError(null); setOpenModal(false); setFormData({ worked_date: '', reason: '' }); await fetchCompOffRequests();
    } catch (err) { setError(err instanceof Error ? err.message : 'Network error'); }
  }
  async function updateRequest(id: string, action: 'approve' | 'reject') {
    setApproving(id);
    try {
      const res = await apiFetch(`${API_BASE}/advanced-attendance/comp-off-requests/${id}/${action}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) { const payload = await res.json().catch(() => ({})); throw new Error(payload.detail || `Failed to ${action} comp-off request`); }
      setSuccess(`Comp-off ${action === 'approve' ? 'approved' : 'rejected'}`); setError(null); await fetchCompOffRequests();
    } catch (err) { setError(err instanceof Error ? err.message : 'Network error'); }
    finally { setApproving(null); }
  }
  const pendingRequests = requests.filter(req => req.status.toLowerCase() === 'pending').length;
  const approvedRequests = requests.filter(req => req.status.toLowerCase() === 'approved').length;
  const pages = Math.max(1, Math.ceil(total / 20));
  const badgeColor = (status: string) => status.toLowerCase() === 'pending' ? 'warning' : status.toLowerCase() === 'approved' ? 'success' : status.toLowerCase() === 'rejected' ? 'error' : 'light';

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name="comp-off" className="size-5" /></span><div><h1 className="text-2xl font-semibold tracking-tight text-secondary">Comp-Off Requests</h1><p className="mt-1 text-sm text-muted">Request compensatory time for days worked outside your schedule.</p></div></div><TailAdminButton onClick={() => setOpenModal(true)} startIcon={<TailAdminIcon name="calendar" className="size-4" />}>Request comp-off</TailAdminButton></header>
    <div className="mb-5 grid gap-4 sm:grid-cols-3">{[{ label: 'Total requests', value: total, icon: 'requests' as const }, { label: 'Approved on this page', value: approvedRequests, icon: 'badge' as const }, { label: 'Pending on this page', value: pendingRequests, icon: 'notifications' as const }].map(stat => <TailAdminCard key={stat.label} className="flex items-center gap-4 p-4"><span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name={stat.icon} className="size-5" /></span><div><p className="text-sm font-medium text-muted">{stat.label}</p><p className="mt-1 text-2xl font-semibold text-secondary">{stat.value}</p></div></TailAdminCard>)}</div>
    {error && <ErrorState error={error} onRetry={() => void fetchCompOffRequests()} />}
    {success && <p role="status" className="mb-4 rounded-lg border border-success/20 bg-success/10 px-4 py-3 text-sm text-success">{success}</p>}
    {loading && !requests.length ? <LoadingState label="Loading comp-off requests" /> : requests.length === 0 ? <TailAdminCard className="p-6"><EmptyState title="No comp-off requests found" description="Worked on a holiday? Request a compensatory off day." /></TailAdminCard> : <TailAdminCard className="overflow-hidden">
      <div className="overflow-x-auto"><TailAdminTable className="min-w-[700px]"><TailAdminTableHead><TailAdminTableRow>{['Worked date', 'Reason', 'Status', 'Actions'].map((label, index) => <TailAdminTableCell key={label} isHeader className={index === 3 ? 'text-right' : ''}>{label}</TailAdminTableCell>)}</TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{requests.map(req => <TailAdminTableRow key={req.id} className="hover:bg-canvas"><TailAdminTableCell className="font-medium">{new Date(req.worked_date).toLocaleDateString()}</TailAdminTableCell><TailAdminTableCell>{req.reason || '—'}</TailAdminTableCell><TailAdminTableCell><TailAdminBadge color={badgeColor(req.status)}>{req.status}</TailAdminBadge></TailAdminTableCell><TailAdminTableCell className="text-right">{req.status === 'Pending' ? <div className="flex flex-wrap justify-end gap-2"><TailAdminButton size="sm" disabled={approving === req.id} onClick={() => void updateRequest(req.id, 'approve')} startIcon={<TailAdminIcon name="badge" className="size-4" />}>Approve</TailAdminButton><TailAdminButton size="sm" variant="outline" disabled={approving === req.id} className="!text-error-600 hover:!border-error-200 hover:!bg-error-50" onClick={() => void updateRequest(req.id, 'reject')} startIcon={<TailAdminIcon name="problem" className="size-4" />}>Reject</TailAdminButton></div> : <span className="text-sm text-muted">Processed</span>}</TailAdminTableCell></TailAdminTableRow>)}</TailAdminTableBody></TailAdminTable></div>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-muted"><span>Showing {Math.min((page - 1) * 20 + 1, total)}–{Math.min(page * 20, total)} of {total}</span><div className="flex items-center gap-2"><TailAdminButton size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(current => current - 1)}>Previous</TailAdminButton><span>Page {page} of {pages}</span><TailAdminButton size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage(current => current + 1)}>Next</TailAdminButton></div></footer>
    </TailAdminCard>}
    <TailAdminModal open={openModal} onClose={() => setOpenModal(false)} title="Request comp-off" description="Provide the date you worked and an optional reason." size="md" footer={<><TailAdminButton variant="outline" onClick={() => setOpenModal(false)}>Cancel</TailAdminButton><TailAdminButton onClick={() => void handleSubmit()} disabled={!formData.worked_date}>Submit request</TailAdminButton></>}>
      <div className="space-y-4"><TailAdminInput label="Worked date" type="date" required value={formData.worked_date} onChange={event => setFormData(current => ({ ...current, worked_date: event.target.value }))} hint="Date when you worked, usually on a weekend or holiday." /><div><label htmlFor="comp-off-reason" className="mb-1.5 block text-sm font-medium text-gray-700">Reason (optional)</label><textarea id="comp-off-reason" rows={3} value={formData.reason} onChange={event => setFormData(current => ({ ...current, reason: event.target.value }))} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10" /></div></div>
    </TailAdminModal>
  </div>;
}
