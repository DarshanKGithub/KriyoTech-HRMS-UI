'use client';

import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { ErrorState } from '@/components/common/States';
import { TailAdminButton } from '@/components/tailadmin/Button';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';

const API_BASE_URL = getApiBaseUrl();

export default function ITStatementPage() {
  const currentYear = new Date().getFullYear();
  const { token, status } = useAuth();
  const { data: salaryData, isLoading, error } = useQuery({
    queryKey: ['currentSalary'],
    queryFn: async () => {
      const response = await apiFetch(`${API_BASE_URL}/payroll/salary`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('Failed to load salary details');
      return response.json();
    },
    enabled: status === 'ready' && !!token,
  });
  const baseSalary = salaryData?.base_salary ? `₹${salaryData.base_salary.toLocaleString()}` : 'Not available';
  const salaryGrade = salaryData?.grade || 'None';

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5 flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name="it-declaration" className="size-5" /></span><div><h1 className="text-2xl font-semibold tracking-tight text-secondary">IT Statement</h1><p className="mt-1 text-sm text-muted">Financial year {currentYear - 1}–{currentYear}</p></div></div><TailAdminButton variant="outline" disabled startIcon={<TailAdminIcon name="docs" className="size-4" />}>Download PDF</TailAdminButton></header>
    {error && <ErrorState error={error} />}
    <TailAdminCard className="p-4 sm:p-6 lg:p-8"><h2 className="text-lg font-semibold text-secondary">Income tax statement overview</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2"><div className="rounded-xl border border-line bg-canvas p-4"><p className="text-sm font-medium text-muted">Current base salary</p><p className="mt-2 text-lg font-semibold text-secondary">{isLoading ? 'Loading…' : baseSalary}</p></div><div className="rounded-xl border border-line bg-canvas p-4"><p className="text-sm font-medium text-muted">Salary grade</p><p className="mt-2 text-lg font-semibold text-secondary">{isLoading ? 'Loading…' : salaryGrade}</p></div></div>
      <div className="mt-5 flex min-h-52 flex-col justify-center rounded-xl border border-line bg-canvas p-5 text-center">{isLoading ? <p className="text-sm text-muted">Loading your IT statement details…</p> : error ? <p className="text-sm text-error-600">Unable to load IT statement data at this time.</p> : <><p className="font-medium text-secondary">Tax data is not yet available for this view.</p><p className="mt-1 text-sm text-muted">This page will display your actual income tax computation when the payroll tax API is integrated.</p></>}</div>
    </TailAdminCard>
  </div>;
}
