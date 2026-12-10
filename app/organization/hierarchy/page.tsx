'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';

interface OrgNode { id: string; full_name: string; designation: string | null; department: string | null; manager_id: string | null; children: OrgNode[] }
const API_BASE = getApiBaseUrl();
function OrgNodeComponent({ node, level = 0 }: { node: OrgNode; level?: number }) {
  return <div className="relative mt-3" style={{ marginLeft: level ? 18 : 0 }}>
    {level > 0 && <><span aria-hidden="true" className="absolute -left-4 top-6 h-px w-4 bg-gray-300"/><span aria-hidden="true" className="absolute -left-4 -top-3 h-9 w-px bg-gray-300"/></>}
    <TailAdminCard className={`relative z-10 inline-block min-w-64 p-4 ${level === 0 ? 'border-brand-100 bg-brand-50/40' : ''}`}>
      <p className="text-sm font-semibold text-secondary">{node.full_name}</p><p className="mt-0.5 text-sm text-muted">{node.designation || 'No Designation'}</p><span className="mt-2 inline-flex rounded-md bg-blue-light-50 px-2 py-1 text-xs font-semibold text-blue-light-700">{node.department || 'No Department'}</span>
    </TailAdminCard>
    {node.children?.length > 0 && <div className="relative mt-1">{node.children.length > 1 && <span aria-hidden="true" className="absolute left-4 top-0 bottom-5 w-px bg-gray-300"/>}{node.children.map(child => <OrgNodeComponent key={child.id} node={child} level={level + 1} />)}</div>}
  </div>;
}
export default function OrganizationHierarchyPage() {
  const { token } = useAuth();
  const [hierarchy, setHierarchy] = useState<OrgNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const fetchHierarchy = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setError('');
    try { const res = await apiFetch(`${API_BASE}/org/hierarchy`, { headers: { Authorization: `Bearer ${token}` } }); if (!res.ok) throw new Error(`Organization hierarchy could not be loaded (${res.status}).`); setHierarchy(await res.json()); }
    catch (err) { setError(err instanceof Error ? err.message : 'Network error'); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { void fetchHierarchy(); }, [fetchHierarchy]);
  return <div className="p-4 md:p-6">
    <Breadcrumbs />
    <header className="mb-6 flex items-center gap-3"><span aria-hidden="true" className="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name="hierarchy" className="size-6" /></span><div><h1 className="text-xl font-semibold text-secondary">Organization Hierarchy</h1><p className="mt-1 text-sm text-muted">Reporting relationships across your organization</p></div></header>
    {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">{error}<button type="button" className="font-semibold underline" onClick={() => void fetchHierarchy()}>Retry</button></div>}
    <TailAdminCard className="min-h-80 overflow-x-auto p-5 sm:p-8">{loading ? <p role="status" className="py-8 text-center text-sm text-muted">Loading organization hierarchy…</p> : hierarchy.length ? hierarchy.map(root => <OrgNodeComponent key={root.id} node={root} />) : <p className="py-8 text-center text-sm text-muted">No organization hierarchy data available.</p>}</TailAdminCard>
  </div>;
}
