'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch, buildApiUrl } from '@/lib/apiBase';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

type Dept = { id: string; name: string };
export default function DepartmentsPage() {
  const auth = useAuth();
  const [depts, setDepts] = useState<Dept[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const fetchDepts = useCallback(async () => {
    setLoading(true); setError('');
    try { const res = await apiFetch(buildApiUrl('/org/departments'), { headers: { Authorization: `Bearer ${auth.token}` } }); if (!res.ok) throw new Error(`Departments could not be loaded (${res.status}).`); setDepts(await res.json()); }
    catch (err) { setError(err instanceof Error ? err.message : 'Departments could not be loaded.'); }
    finally { setLoading(false); }
  }, [auth.token]);
  useEffect(() => { if (auth.status !== 'loading') void fetchDepts(); }, [auth.status, fetchDepts]);
  async function handleCreate() {
    if (!name.trim() || saving) return;
    setSaving(true); setError('');
    try { const res = await apiFetch(buildApiUrl('/org/departments'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` }, body: JSON.stringify({ name }) }); if (!res.ok) throw new Error(`Department could not be created (${res.status}).`); setName(''); await fetchDepts(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Department could not be created.'); }
    finally { setSaving(false); }
  }
  return <div className="mx-auto max-w-screen-2xl p-4 md:p-6">
    <Breadcrumbs />
    <TailAdminCard className="mx-auto max-w-2xl p-5 sm:p-6">
      <h1 className="text-xl font-semibold text-secondary">Departments</h1><p className="mt-1 text-sm text-muted">Manage organization departments</p>
      {error && <div role="alert" className="mt-4 rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">{error}<button type="button" className="ml-2 font-semibold underline" onClick={() => void fetchDepts()}>Retry</button></div>}
      <form className="my-5 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={event => { event.preventDefault(); void handleCreate(); }}><TailAdminInput label="Department name" value={name} onChange={event => setName(event.target.value)} required /><TailAdminButton type="submit" disabled={saving}>{saving ? 'Adding…' : 'Add'}</TailAdminButton></form>
      {loading ? <p role="status" className="py-5 text-sm text-muted">Loading departments…</p> : depts.length ? <div className="overflow-x-auto"><TailAdminTable aria-label="Departments"><TailAdminTableHead><TailAdminTableRow><TailAdminTableCell isHeader>Department</TailAdminTableCell></TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{depts.map(d => <TailAdminTableRow key={d.id}><TailAdminTableCell>{d.name}</TailAdminTableCell></TailAdminTableRow>)}</TailAdminTableBody></TailAdminTable></div> : <p className="border-t border-line py-5 text-sm text-muted">No departments yet.</p>}
    </TailAdminCard>
  </div>;
}
