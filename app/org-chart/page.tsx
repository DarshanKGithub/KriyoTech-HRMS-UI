'use client';

import { useEffect, useState } from 'react';
import { apiFetch as fetch } from '@/lib/apiBase';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { useAuth } from '@/components/auth/AuthContext';
import { ErrorState, EmptyState, LoadingState } from '@/components/common/States';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { getApiBaseUrl } from '@/lib/apiBase';

const API_BASE = getApiBaseUrl();
type OrgNode = { id: string; full_name: string; designation: string | null; department: string | null; manager_id: string | null; children: OrgNode[] };

function OrgNodeComponent({ node, level = 0 }: { node: OrgNode; level?: number }) {
  return <div className="relative mt-4" style={{ marginLeft: level ? 16 : 0 }}>
    {level > 0 && <><span aria-hidden="true" className="absolute -left-4 top-6 h-px w-4 bg-gray-300 dark:bg-gray-700"/><span aria-hidden="true" className="absolute -left-4 -top-4 h-10 w-px bg-gray-300 dark:bg-gray-700"/></>}
    <TailAdminCard className="relative z-10 max-w-sm p-4">
      <div className="flex items-center gap-3"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-300"><TailAdminIcon name="profile" className="size-5" /></span><div className="min-w-0"><p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{node.full_name}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{node.designation || 'Employee'}{node.department ? ` · ${node.department}` : ''}</p></div></div>
    </TailAdminCard>
    {node.children?.length > 0 && <div className="relative">{node.children.length > 1 && <span aria-hidden="true" className="absolute left-5 top-0 bottom-6 w-px bg-gray-300 dark:bg-gray-700"/>}{node.children.map(child => <OrgNodeComponent key={child.id} node={child} level={level + 1} />)}</div>}
  </div>;
}

export default function OrgChartPage() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hierarchy, setHierarchy] = useState<OrgNode[]>([]);
  useEffect(() => { if (token) void fetchHierarchy(); }, [token]);
  async function fetchHierarchy() {
    setLoading(true); setError(null);
    try {
      const response = await fetch(`${API_BASE}/org/hierarchy`, { headers: { Authorization: `Bearer ${token}` } });
      if (response.ok) { const data = await response.json(); setHierarchy(data || []); }
      else throw new Error('Failed to load organization hierarchy');
    } catch (err) { setError(err instanceof Error ? err.message : 'Network error'); }
    finally { setLoading(false); }
  }
  return <div className="p-4 md:p-6">
    <Breadcrumbs />
    <header className="mb-6 flex items-center gap-3"><span aria-hidden="true" className="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"><TailAdminIcon name="hierarchy" className="size-6" /></span><div><h1 className="text-xl font-semibold text-gray-900 dark:text-white">Organization Chart</h1><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Visualize the reporting structure of your company.</p></div></header>
    {error && <ErrorState error={error} onRetry={() => void fetchHierarchy()} />}
    {loading ? <LoadingState label="Loading organization chart" /> : <TailAdminCard className="min-h-96 overflow-x-auto p-5 sm:p-8">{hierarchy.length ? hierarchy.map(rootNode => <OrgNodeComponent key={rootNode.id} node={rootNode} />) : <EmptyState title="No organizational data available" description="Assign managers to employees to build the hierarchy." />}</TailAdminCard>}
  </div>;
}
