'use client';

import type { SalaryHistoryItem } from '@/types/api.generated';
import { apiFetch } from '@/lib/apiBase';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { getApiBaseUrl } from '@/lib/apiBase';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';
import { TailAdminTable, TailAdminTableBody, TailAdminTableCell, TailAdminTableHead, TailAdminTableRow } from '@/components/tailadmin/Table';

const API_BASE_URL = getApiBaseUrl();

export default function SalaryRevisionPage() {
  const { token, status } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ['salaryHistory', 1, 10],
    queryFn: async () => {
      const response = await apiFetch(`${API_BASE_URL}/payroll/salary-history?page=1&size=10`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('Failed to load salary history');
      return response.json();
    },
    enabled: status === 'ready' && !!token,
  });
  const salaryHistory: SalaryHistoryItem[] = data?.items ?? [];

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name="revision" className="size-5" /></span><div><h1 className="text-2xl font-semibold tracking-tight text-secondary">Salary Revision History</h1><p className="mt-1 text-sm text-muted">Review effective dates and recorded salary changes.</p></div></header>
    <TailAdminCard className="overflow-hidden">
      {isLoading ? <div className="p-4"><LoadingState label="Loading salary revision history" /></div> : error ? <div className="p-4"><ErrorState error={error} /></div> : salaryHistory.length === 0 ? <EmptyState title="No salary revisions" description="No salary revisions are available for your account." /> :
        <div className="overflow-x-auto"><TailAdminTable className="min-w-[640px]"><TailAdminTableHead><TailAdminTableRow>{['Effective date', 'Base salary', 'Grade', 'Change reason'].map(label => <TailAdminTableCell key={label} isHeader>{label}</TailAdminTableCell>)}</TailAdminTableRow></TailAdminTableHead><TailAdminTableBody>
          {salaryHistory.map(revision => <TailAdminTableRow key={revision.id} className="hover:bg-canvas"><TailAdminTableCell className="font-medium text-secondary">{new Date(revision.effective_from).toLocaleDateString()}</TailAdminTableCell><TailAdminTableCell>₹{revision.base_salary.toLocaleString()}</TailAdminTableCell><TailAdminTableCell className="font-medium">{revision.grade || 'N/A'}</TailAdminTableCell><TailAdminTableCell>{revision.reason_for_change || 'Salary update'}</TailAdminTableCell></TailAdminTableRow>)}
        </TailAdminTableBody></TailAdminTable></div>}
    </TailAdminCard>
  </div>;
}
