'use client';

import { useCallback, useEffect, useState } from 'react';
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
import { TailAdminSelect } from '@/components/tailadmin/Select';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

const API_BASE = getApiBaseUrl();
interface GatePass { id: string; employee_id: string; category: string; reason: string; exit_time: string; expected_return_time: string; status: string; approver_id?: string; admin_comments?: string; created_at: string; updated_at: string }
interface PaginatedResponse { items: GatePass[]; total: number; page: number; size: number }

export default function GatePassPage() {
  const { user, token } = useAuth();
  const { hasPermission } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [gatePasses, setGatePasses] = useState<GatePass[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [approving, setApproving] = useState<string | null>(null);
  const [formData, setFormData] = useState({ category: 'Personal Work', reason: '', exit_time: '', expected_return_time: '' });
  const isAdmin = hasPermission('manage_gatepasses');

  const fetchGatePasses = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true);
    try {
      const res = await apiFetch(`${API_BASE}/engagement/gatepasses`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed to load gate passes');
      const data: PaginatedResponse = await res.json(); setGatePasses(data.items); setError(null);
    } catch (err) { setError(err instanceof Error ? err.message : 'Failed to load gate passes'); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { void fetchGatePasses(); }, [fetchGatePasses]);

  async function handleSubmit() {
    if (!formData.reason || !formData.exit_time || !formData.expected_return_time) { setError('All fields are required'); return; }
    if (new Date(formData.expected_return_time) <= new Date(formData.exit_time)) { setError('Return time must be after exit time'); return; }
    try {
      const res = await apiFetch(`${API_BASE}/engagement/gatepasses`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ employee_id: user?.id, category: formData.category, reason: formData.reason, exit_time: new Date(formData.exit_time).toISOString(), expected_return_time: new Date(formData.expected_return_time).toISOString() }) });
      if (!res.ok) { const payload = await res.json().catch(() => ({})); throw new Error(payload.detail || 'Failed to request gate pass'); }
      setSuccess('Gate pass requested successfully'); setError(null); setOpenModal(false); setFormData({ category: 'Personal Work', reason: '', exit_time: '', expected_return_time: '' }); await fetchGatePasses();
    } catch (err) { setError(err instanceof Error ? err.message : 'Network error'); }
  }
  async function updateStatus(id: string, status: 'approved' | 'rejected') {
    setApproving(id);
    try {
      const res = await apiFetch(`${API_BASE}/engagement/gatepasses/${id}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) });
      if (!res.ok) throw new Error(`Failed to ${status === 'approved' ? 'approve' : 'reject'}`);
      setSuccess(`Gate pass ${status}`); setError(null); await fetchGatePasses();
    } catch (err) { setError(err instanceof Error ? err.message : 'Network error'); }
    finally { setApproving(null); }
  }
  const statusColor = (status: string) => status === 'approved' ? 'success' : status === 'rejected' ? 'error' : 'warning';
  const formatTime = (value: string) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5 flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name="badge" className="size-5" /></span><div><h1 className="text-2xl font-semibold tracking-tight text-secondary">{isAdmin ? 'Gate Pass Management' : 'Gate Pass Requests'}</h1><p className="mt-1 text-sm text-muted">{isAdmin ? 'Review and process employee gate pass requests.' : 'Request and track a gate pass.'}</p></div></div>{!isAdmin && <TailAdminButton onClick={() => setOpenModal(true)} startIcon={<TailAdminIcon name="requests" className="size-4" />}>Request gate pass</TailAdminButton>}</header>
    {error && <ErrorState error={error} onRetry={() => void fetchGatePasses()} />}
    {success && <p role="status" className="mb-4 rounded-lg border border-success/20 bg-success/10 px-4 py-3 text-sm text-success">{success}</p>}
    {loading ? <LoadingState label="Loading gate passes" /> : gatePasses.length === 0 ? <TailAdminCard className="p-6"><EmptyState title={isAdmin ? 'No gate pass requests yet' : 'You have not requested any gate passes'} /></TailAdminCard> : <TailAdminCard className="overflow-hidden"><div className="overflow-x-auto"><TailAdminTable className="min-w-[850px]"><TailAdminTableHead><TailAdminTableRow><TailAdminTableCell isHeader>Date requested</TailAdminTableCell>{isAdmin && <TailAdminTableCell isHeader>Employee</TailAdminTableCell>}<TailAdminTableCell isHeader>Category</TailAdminTableCell><TailAdminTableCell isHeader>Exit time</TailAdminTableCell><TailAdminTableCell isHeader>Return time</TailAdminTableCell><TailAdminTableCell isHeader>Status</TailAdminTableCell>{isAdmin && <TailAdminTableCell isHeader>Actions</TailAdminTableCell>}</TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{gatePasses.map(pass => <TailAdminTableRow key={pass.id} className="hover:bg-canvas"><TailAdminTableCell>{new Date(pass.created_at).toLocaleDateString()}</TailAdminTableCell>{isAdmin && <TailAdminTableCell><code className="rounded bg-canvas px-1.5 py-0.5">{pass.employee_id}</code></TailAdminTableCell>}<TailAdminTableCell>{pass.category}</TailAdminTableCell><TailAdminTableCell>{formatTime(pass.exit_time)}</TailAdminTableCell><TailAdminTableCell>{formatTime(pass.expected_return_time)}</TailAdminTableCell><TailAdminTableCell><TailAdminBadge color={statusColor(pass.status)}>{pass.status}</TailAdminBadge></TailAdminTableCell>{isAdmin && <TailAdminTableCell>{pass.status === 'pending' && <div className="flex flex-wrap gap-2"><TailAdminButton size="sm" disabled={approving === pass.id} onClick={() => void updateStatus(pass.id, 'approved')}>Approve</TailAdminButton><TailAdminButton size="sm" variant="outline" disabled={approving === pass.id} className="!text-error-600 hover:!border-error-200 hover:!bg-error-50" onClick={() => void updateStatus(pass.id, 'rejected')}>Reject</TailAdminButton></div>}</TailAdminTableCell>}</TailAdminTableRow>)}</TailAdminTableBody></TailAdminTable></div></TailAdminCard>}
    <TailAdminModal open={openModal} onClose={() => setOpenModal(false)} title="Request gate pass" description="Enter the reason and expected time away." size="md" footer={<><TailAdminButton variant="outline" onClick={() => setOpenModal(false)}>Cancel</TailAdminButton><TailAdminButton onClick={() => void handleSubmit()}>Request gate pass</TailAdminButton></>}>
      <div className="space-y-4"><TailAdminSelect label="Category" value={formData.category} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData(current => ({ ...current, category: e.target.value }))}><option value="Personal Work">Personal Work</option><option value="Medical">Medical</option><option value="Emergency">Emergency</option><option value="Official Work">Official Work</option></TailAdminSelect><div><label htmlFor="gate-pass-reason" className="mb-1.5 block text-sm font-medium text-gray-700">Reason</label><textarea id="gate-pass-reason" rows={3} required value={formData.reason} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(current => ({ ...current, reason: e.target.value }))} placeholder="Explain the reason for your gate pass" className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10" /></div><TailAdminInput label="Exit time" type="datetime-local" required value={formData.exit_time} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(current => ({ ...current, exit_time: e.target.value }))} /><TailAdminInput label="Expected return time" type="datetime-local" required value={formData.expected_return_time} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(current => ({ ...current, expected_return_time: e.target.value }))} /></div>
    </TailAdminModal>
  </div>;
}
