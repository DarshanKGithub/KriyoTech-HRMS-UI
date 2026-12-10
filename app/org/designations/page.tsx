'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch, buildApiUrl } from '@/lib/apiBase';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminInput } from '@/components/tailadmin/Input';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

type Des = { id: string; name: string };
export default function DesignationsPage() {
  const auth = useAuth();
  const [list, setList] = useState<Des[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const fetchList = useCallback(async () => {
    setLoading(true); setError('');
    try { const res = await apiFetch(buildApiUrl('/org/designations'), { headers: { Authorization: `Bearer ${auth.token}` } }); if (!res.ok) throw new Error(`Designations could not be loaded (${res.status}).`); setList(await res.json()); }
    catch (err) { setError(err instanceof Error ? err.message : 'Designations could not be loaded.'); }
    finally { setLoading(false); }
  }, [auth.token]);
  useEffect(() => { if (auth.status !== 'loading') void fetchList(); }, [auth.status, fetchList]);
  async function handleCreate() {
    if (!name.trim() || saving) return;
    setSaving(true); setError('');
    try { const res = await apiFetch(buildApiUrl('/org/designations'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` }, body: JSON.stringify({ name }) }); if (!res.ok) throw new Error(`Designation could not be created (${res.status}).`); setName(''); await fetchList(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Designation could not be created.'); }
    finally { setSaving(false); }
  }
  return <div className="mx-auto max-w-screen-2xl p-4 md:p-6">
    <Breadcrumbs />
    <TailAdminCard className="mx-auto max-w-2xl p-5 sm:p-6">
      <h1 className="text-xl font-semibold text-secondary">Designations</h1><p className="mt-1 text-sm text-muted">Manage role titles and designations</p>
      {error && <div role="alert" className="mt-4 rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">{error}<button type="button" className="ml-2 font-semibold underline" onClick={() => void fetchList()}>Retry</button></div>}
      <form className="my-5 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={event => { event.preventDefault(); void handleCreate(); }}><TailAdminInput label="Designation name" value={name} onChange={event => setName(event.target.value)} required /><TailAdminButton type="submit" disabled={saving}>{saving ? 'Adding…' : 'Add'}</TailAdminButton></form>
      {loading ? <p role="status" className="py-5 text-sm text-muted">Loading designations…</p> : list.length ? <div className="overflow-x-auto"><TailAdminTable aria-label="Designations"><TailAdminTableHead><TailAdminTableRow><TailAdminTableCell isHeader>Designation</TailAdminTableCell></TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{list.map(d => <TailAdminTableRow key={d.id}><TailAdminTableCell>{d.name}</TailAdminTableCell></TailAdminTableRow>)}</TailAdminTableBody></TailAdminTable></div> : <p className="border-t border-line py-5 text-sm text-muted">No designations yet.</p>}
    </TailAdminCard>
  </div>;
}
