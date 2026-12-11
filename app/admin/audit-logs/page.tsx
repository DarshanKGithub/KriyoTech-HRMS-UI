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
import { TailAdminSelect } from '@/components/tailadmin/Select';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

const API_BASE_URL = getApiBaseUrl();
type AuditLog = { id: string; actor_id: string | null; action: string; object_type: string; object_id: string | null; data: string | null; created_at: string };
type PaginatedResponse = { items: AuditLog[]; total: number; page: number; size: number };

export default function AuditLogsPage() {
  const auth = useAuth();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [objectType, setObjectType] = useState('');
  const [actorId, setActorId] = useState('');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  useEffect(() => {
    if (auth.status === 'ready' && !hasPermission('view_audit_logs')) router.push('/login');
  }, [auth.status, hasPermission, router]);

  const fetchLogs = useCallback(async () => {
    if (!auth.token) { setLoading(false); return; }
    setLoading(true); setError(null);
    try {
      const params = new URLSearchParams({ page: page.toString(), size: pageSize.toString() });
      if (objectType) params.set('object_type', objectType);
      if (actorId) params.set('actor_id', actorId);
      const response = await apiFetch(`${API_BASE_URL}/admin/audit-logs?${params}`, { headers: { Authorization: `Bearer ${auth.token}` } });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.detail || 'Failed to fetch audit logs');
      }
      const data = await response.json() as PaginatedResponse;
      setLogs(data.items); setTotal(data.total);
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to reach backend'); setLogs([]); }
    finally { setLoading(false); }
  }, [auth.token, page, pageSize, objectType, actorId]);
  useEffect(() => { void fetchLogs(); }, [fetchLogs]);

  if (auth.status === 'ready' && !hasPermission('view_audit_logs')) return null;
  const formatDate = (value: string) => new Date(value).toLocaleString();
  const actionColor = (action: string) => action === 'CREATE' ? 'success' : action === 'UPDATE' ? 'warning' : action === 'DELETE' ? 'error' : 'light';

  return <div className="p-4 md:p-6">
    <Breadcrumbs />
    <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
      <div><p className="mb-1 flex items-center gap-2 text-sm font-medium text-brand-600"><TailAdminIcon name="docs" className="size-4" />Audit Logs</p><h1 className="text-2xl font-semibold tracking-tight text-secondary">System audit trail</h1><p className="mt-1 text-sm text-muted">Review actions performed across employees and organization settings.</p></div>
      <TailAdminBadge color="primary">Admin access</TailAdminBadge>
    </header>
    <TailAdminCard className="mb-5 p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1fr)_auto] sm:items-end">
        <TailAdminSelect label="Object type" value={objectType} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { setObjectType(e.target.value); setPage(1); }}>
          <option value="">All types</option><option value="Employee">Employee</option><option value="Department">Department</option><option value="Designation">Designation</option><option value="User">User</option>
        </TailAdminSelect>
        <TailAdminInput label="Actor ID" placeholder="Filter by actor ID" value={actorId} onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setActorId(e.target.value); setPage(1); }} />
        <TailAdminButton variant="outline" onClick={() => { setObjectType(''); setActorId(''); setPage(1); }}>Clear filters</TailAdminButton>
      </div>
    </TailAdminCard>
    {error && <ErrorState error={error} onRetry={() => void fetchLogs()} />}
    {loading ? <LoadingState label="Loading audit logs" /> : logs.length ? <TailAdminCard className="overflow-hidden">
      <div className="overflow-x-auto"><TailAdminTable className="min-w-[850px]"><TailAdminTableHead><TailAdminTableRow>
        {['Timestamp', 'Action', 'Object type', 'Object ID', 'Actor ID', 'Details'].map(label => <TailAdminTableCell key={label} isHeader>{label}</TailAdminTableCell>)}
      </TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>{logs.map(log => <TailAdminTableRow key={log.id} className="hover:bg-canvas">
        <TailAdminTableCell>{formatDate(log.created_at)}</TailAdminTableCell><TailAdminTableCell><TailAdminBadge color={actionColor(log.action)}>{log.action}</TailAdminBadge></TailAdminTableCell><TailAdminTableCell>{log.object_type}</TailAdminTableCell>
        <TailAdminTableCell><code className="rounded bg-canvas px-1.5 py-0.5">{log.object_id || '-'}</code></TailAdminTableCell><TailAdminTableCell><code className="rounded bg-canvas px-1.5 py-0.5">{log.actor_id || '-'}</code></TailAdminTableCell>
        <TailAdminTableCell><TailAdminButton size="sm" variant="outline" onClick={() => setSelectedLog(log)}>View details</TailAdminButton></TailAdminTableCell>
      </TailAdminTableRow>)}</TailAdminTableBody></TailAdminTable></div>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-muted"><span>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}</span><div className="flex items-center gap-2"><TailAdminSelect aria-label="Rows per page" value={String(pageSize)} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { setPageSize(Number(e.target.value)); setPage(1); }} className="h-9 w-20 px-2"><option value={10}>10</option><option value={20}>20</option><option value={50}>50</option></TailAdminSelect><TailAdminButton size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(current => current - 1)}>Previous</TailAdminButton><span>Page {page} of {Math.max(1, Math.ceil(total / pageSize))}</span><TailAdminButton size="sm" variant="outline" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(current => current + 1)}>Next</TailAdminButton></div></footer>
    </TailAdminCard> : !error && <TailAdminCard className="p-6"><EmptyState title="No audit logs found" description="Try adjusting your filters." /></TailAdminCard>}
    <TailAdminModal open={Boolean(selectedLog)} onClose={() => setSelectedLog(null)} title="Audit log details" description="Recorded event information." size="md" footer={<TailAdminButton variant="outline" onClick={() => setSelectedLog(null)}>Close</TailAdminButton>}>
      {selectedLog && <dl className="grid gap-4 sm:grid-cols-2">{[['ID', selectedLog.id], ['Timestamp', formatDate(selectedLog.created_at)], ['Action', selectedLog.action], ['Object type', selectedLog.object_type], ['Object ID', selectedLog.object_id || '-'], ['Actor ID', selectedLog.actor_id || '-']].map(([label, value]) => <div key={label}><dt className="text-xs font-medium text-muted">{label}</dt><dd className="mt-1 break-all text-sm text-secondary">{value}</dd></div>)}<div className="sm:col-span-2"><dt className="text-xs font-medium text-muted">Data</dt><dd className="mt-1 max-h-64 overflow-auto rounded-lg bg-canvas p-3"><pre className="whitespace-pre-wrap break-all text-xs text-secondary">{selectedLog.data ? (() => { try { return JSON.stringify(JSON.parse(selectedLog.data), null, 2); } catch { return selectedLog.data; } })() : 'N/A'}</pre></dd></div></dl>}
    </TailAdminModal>
  </div>;
}
