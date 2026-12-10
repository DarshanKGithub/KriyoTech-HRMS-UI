'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState, LoadingState } from '@/components/common/States';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { apiFetch, buildApiUrl } from '@/lib/apiBase';

export default function ReportsPage() {
  const { token, user } = useAuth();
  const [error, setError] = useState('');
  const query = useQuery({ queryKey: ['core-report', user?.tenant_id], queryFn: ({ signal }) => apiRequest<{ counts: Record<string, number> }>('/dashboard/reports/core', token, { signal }), enabled: Boolean(token) });
  async function download() {
    try { const response = await apiFetch(buildApiUrl('/dashboard/reports/core.csv'), { headers: { Authorization: `Bearer ${token}` } }); if (!response.ok) throw new Error('Report could not be downloaded.'); const url = URL.createObjectURL(await response.blob()); const link = document.createElement('a'); link.href = url; link.download = 'core-hr-report.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
    catch (err) { setError(getErrorMessage(err)); }
  }
  return <div>
    <PageHeader title="HR reports" description="Current company totals across people, hiring, lifecycle, support and document workflows." />
    {error && <div role="alert" className="mb-4 rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">{error}</div>}
    {query.isLoading ? <LoadingState /> : query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <>
      <TailAdminButton className="mb-5" onClick={() => void download()}>Download company report</TailAdminButton>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(query.data?.counts ?? {}).map(([name, value]) => <TailAdminCard key={name} className="p-5"><p className="text-sm capitalize text-muted">{name.replaceAll('_', ' ')}</p><p className="mt-2 text-3xl font-semibold tracking-tight text-secondary">{value}</p></TailAdminCard>)}</div>
      {!Object.keys(query.data?.counts ?? {}).length && <p className="text-sm text-muted">No report totals were returned.</p>}
    </>}
  </div>;
}
