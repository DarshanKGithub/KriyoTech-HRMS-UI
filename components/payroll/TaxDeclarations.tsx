'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { apiFetch, buildApiUrl } from '@/lib/apiBase';
import { TailAdminBadge } from '@/components/tailadmin/Badge';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminModal } from '@/components/tailadmin/Modal';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

type Declaration = { id: string; employee_id: string; employee_name: string; financial_year: number; category: string; declared_amount: number; approved_amount: number | null; proof_document_id: string | null; status: string; review_note: string | null };

export function TaxDeclarations({ proofOnly = false }: { proofOnly?: boolean }) {
  const { token, user } = useAuth();
  const { hasPermission } = usePermissions();
  const cache = useQueryClient();
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [editing, setEditing] = useState<Declaration | null>(null);
  const [review, setReview] = useState<Declaration | null>(null);
  const [approved, setApproved] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const query = useQuery({ queryKey: ['tax-declarations', user?.tenant_id, user?.id, year], queryFn: ({ signal }) => apiRequest<Declaration[]>(`/financials/tax-declarations?year=${year}`, token, { signal }), enabled: Boolean(token) });
  const update = useMutation({ mutationFn: ({ path, body }: { path: string; body?: unknown }) => apiRequest(path, token, { method: 'POST', body: body ? JSON.stringify(body) : undefined }), onSuccess: () => { setReview(null); setMessage('Declaration updated.'); void cache.invalidateQueries({ queryKey: ['tax-declarations'] }); }, onError: err => setError(getErrorMessage(err)) });

  async function save(event: FormEvent) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      let proof = editing?.proof_document_id ?? null;
      if (file) {
        const data = new FormData(); data.append('document_type', 'Investment proof'); data.append('file', file);
        proof = (await apiRequest<{ id: string }>(`/employees/${user?.employee_id}/documents`, token, { method: 'POST', body: data })).id;
      }
      await apiRequest(`/financials/tax-declarations${editing ? `/${editing.id}` : ''}`, token, { method: editing ? 'PUT' : 'POST', body: JSON.stringify({ financial_year: Number(year), category, declared_amount: Number(amount), proof_document_id: proof }) });
      setMessage('Draft saved. Submit it when your details and proof are ready.'); setCategory(''); setAmount(''); setFile(null); setEditing(null); void cache.invalidateQueries({ queryKey: ['tax-declarations'] });
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }
  async function download(id: string) {
    try {
      const response = await apiFetch(buildApiUrl(`/employees/documents/${id}/download`), { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('Proof could not be downloaded.');
      const url = URL.createObjectURL(await response.blob()); const link = document.createElement('a'); link.href = url; link.download = 'investment-proof'; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) { setError(getErrorMessage(err)); }
  }
  const rows = query.data?.filter(row => !proofOnly || Boolean(row.proof_document_id)) ?? [];
  const statusColor = (status: string) => status === 'Approved' ? 'success' : status === 'Rejected' ? 'error' : status === 'Submitted' ? 'warning' : 'light';

  return <div className="space-y-5"><PageHeader title={proofOnly ? 'Investment proofs' : 'Tax declarations'} description="Submit investment declarations and supporting documents for HR review." />
    <div role="note" className="rounded-xl border border-info/20 bg-info/10 px-4 py-3 text-sm leading-6 text-info">Financial year means the year in which your company’s reporting period starts. Approved amounts are reviewed records and do not automatically calculate statutory tax or change payroll deductions.</div>
    {error && <ErrorState error={error} />}{message && <p role="status" className="rounded-lg border border-success/20 bg-success/10 px-4 py-3 text-sm text-success">{message}</p>}
    <TailAdminInput label="Financial year starting" type="number" min="2000" max="2200" value={year} onChange={event => setYear(event.target.value)} className="max-w-xs" />
    {user?.employee_id && <TailAdminCard className="p-5"><form onSubmit={event => void save(event)} className="max-w-2xl space-y-4"><h2 className="text-lg font-semibold text-secondary">{editing ? 'Edit declaration' : 'New declaration'}</h2><TailAdminInput required label="Investment category" maxLength={120} value={category} onChange={event => setCategory(event.target.value)} /><TailAdminInput required label="Declared amount (INR)" type="number" min="0.01" max="9999999999" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} /><div><label htmlFor="tax-proof" className="mb-1.5 block text-sm font-medium text-gray-700">Supporting proof</label><input id="tax-proof" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.txt" onChange={event => setFile(event.target.files?.[0] ?? null)} className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:font-medium file:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600" /><p className="mt-1.5 text-xs text-muted">Upload your own document, up to 10 MB. HR approval requires proof.</p></div><div className="flex flex-wrap gap-2"><TailAdminButton type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save declaration draft'}</TailAdminButton>{editing && <TailAdminButton variant="outline" onClick={() => { setEditing(null); setCategory(''); setAmount(''); }}>Cancel editing</TailAdminButton>}</div></form></TailAdminCard>}
    {query.isLoading ? <LoadingState label="Loading tax declarations" /> : query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <TailAdminCard className="overflow-hidden"><div className="overflow-x-auto"><TailAdminTable className="min-w-[950px]"><TailAdminTableHead><TailAdminTableRow>{['Employee', 'Category', 'Declared (INR)', 'Approved (INR)', 'Status', 'Proof & actions'].map(label => <TailAdminTableCell key={label} isHeader>{label}</TailAdminTableCell>)}</TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{rows.map(row => <TailAdminTableRow key={row.id} className="hover:bg-canvas"><TailAdminTableCell>{row.employee_name}</TailAdminTableCell><TailAdminTableCell>{row.category}{row.review_note && <p className="mt-1 text-xs text-muted">{row.review_note}</p>}</TailAdminTableCell><TailAdminTableCell>{row.declared_amount.toLocaleString('en-IN')}</TailAdminTableCell><TailAdminTableCell>{row.approved_amount?.toLocaleString('en-IN') ?? '—'}</TailAdminTableCell><TailAdminTableCell><TailAdminBadge color={statusColor(row.status)}>{row.status}</TailAdminBadge></TailAdminTableCell><TailAdminTableCell><div className="flex flex-wrap gap-2">{row.proof_document_id && <TailAdminButton size="sm" variant="outline" onClick={() => void download(row.proof_document_id!)}>Download proof</TailAdminButton>}{row.employee_id === user?.employee_id && ['Draft', 'Rejected'].includes(row.status) && <TailAdminButton size="sm" variant="outline" onClick={() => { setEditing(row); setCategory(row.category); setAmount(String(row.declared_amount)); }}>Edit</TailAdminButton>}{row.employee_id === user?.employee_id && row.status === 'Draft' && <TailAdminButton size="sm" disabled={update.isPending} onClick={() => update.mutate({ path: `/financials/tax-declarations/${row.id}/submit` })}>Submit for review</TailAdminButton>}{hasPermission('process_payroll') && row.employee_id !== user?.employee_id && row.status === 'Submitted' && <TailAdminButton size="sm" variant="outline" onClick={() => { setReview(row); setApproved(String(row.declared_amount)); setNote(''); }}>Review declaration</TailAdminButton>}</div></TailAdminTableCell></TailAdminTableRow>)}{!rows.length && <TailAdminTableRow><TailAdminTableCell colSpan={6}><EmptyState title="No declarations for this year" /></TailAdminTableCell></TailAdminTableRow>}</TailAdminTableBody></TailAdminTable></div></TailAdminCard>}
    <TailAdminModal open={Boolean(review)} onClose={() => setReview(null)} title="Review declaration" size="md" footer={<><TailAdminButton variant="outline" disabled={update.isPending || note.trim().length < 2} onClick={() => update.mutate({ path: `/financials/tax-declarations/${review?.id}/review`, body: { approve: false, note } })}>Reject declaration</TailAdminButton><TailAdminButton disabled={update.isPending || note.trim().length < 2 || !review?.proof_document_id} onClick={() => update.mutate({ path: `/financials/tax-declarations/${review?.id}/review`, body: { approve: true, note, approved_amount: Number(approved) } })}>Approve declaration</TailAdminButton></>}>
      <div className="space-y-4"><p className="text-sm font-medium text-secondary">{review?.employee_name} · {review?.category}</p>{review?.proof_document_id ? <TailAdminButton variant="outline" onClick={() => void download(review.proof_document_id!)}>Download supporting proof</TailAdminButton> : <p role="alert" className="rounded-lg border border-warning/20 bg-warning/10 px-3 py-2 text-sm text-warning">Proof is required before approval.</p>}<TailAdminInput label="Approved amount (INR)" type="number" min="0" max={review?.declared_amount} step="0.01" value={approved} onChange={event => setApproved(event.target.value)} /><div><label htmlFor="tax-review-note" className="mb-1.5 block text-sm font-medium text-gray-700">Review note</label><textarea id="tax-review-note" required value={note} onChange={event => setNote(event.target.value)} className="min-h-24 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10" /></div></div>
    </TailAdminModal>
  </div>;
}
