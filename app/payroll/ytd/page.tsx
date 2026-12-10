'use client';

import type { PayslipPublic } from '@/types/api.generated';
import { apiFetch, getApiBaseUrl } from '@/lib/apiBase';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { ErrorState } from '@/components/common/States';
import { TailAdminCard } from '@/components/tailadmin/Card';
import { TailAdminIcon } from '@/components/tailadmin/Icon';

const API_BASE_URL = getApiBaseUrl();

export default function YTDReportsPage() {
  const currentYear = new Date().getFullYear();
  const { token, status } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ['payslips', currentYear],
    queryFn: async () => {
      const response = await apiFetch(`${API_BASE_URL}/payroll/payslips?year=${currentYear}&page=1&size=12`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('Failed to load payslips');
      return response.json();
    },
    enabled: status === 'ready' && !!token,
  });
  const summary = useMemo(() => {
    const items: PayslipPublic[] = data?.items || [];
    const grossEarnings = items.reduce((total, item) => total + (item.gross_salary || 0), 0);
    const netEarnings = items.reduce((total, item) => total + (item.net_salary || 0), 0);
    const totalTax = items.reduce((total, item) => total + (item.total_tax || 0), 0);
    const monthsProcessed = new Set(items.map(item => `${item.year}-${item.month}`)).size;
    return { grossEarnings, netEarnings, totalTax, monthsProcessed, hasPayslips: items.length > 0 };
  }, [data]);
  const formatMoney = (value: number) => value ? `₹${value.toLocaleString()}` : 'Not available';
  const metrics = [
    { label: 'YTD gross earnings', value: formatMoney(summary.grossEarnings), icon: 'investment' as const, color: 'text-brand-600 bg-brand-50' },
    { label: 'YTD net earnings', value: formatMoney(summary.netEarnings), icon: 'payroll' as const, color: 'text-success bg-success/10' },
    { label: 'Months processed', value: summary.hasPayslips ? `${summary.monthsProcessed} months` : 'No data', icon: 'calendar' as const, color: 'text-warning bg-warning/10' },
  ];

  return <div className="p-4 md:p-6"><Breadcrumbs />
    <header className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><TailAdminIcon name="ytd" className="size-5" /></span><div><h1 className="text-2xl font-semibold tracking-tight text-secondary">YTD Reports ({currentYear})</h1><p className="mt-1 text-sm text-muted">Year to date payroll totals from your payslip history.</p></div></header>
    {error && <ErrorState error={error} />}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{metrics.map(metric => <TailAdminCard key={metric.label} className="flex items-center gap-4 p-5"><span className={`grid size-12 shrink-0 place-items-center rounded-xl ${metric.color}`}><TailAdminIcon name={metric.icon} className="size-6" /></span><div><p className="text-sm font-medium text-muted">{metric.label}</p><p className="mt-1 text-xl font-semibold text-secondary">{isLoading ? 'Loading…' : metric.value}</p></div></TailAdminCard>)}</div>
    <TailAdminCard className="mt-5 p-4 sm:p-6"><h2 className="text-lg font-semibold text-secondary">Statutory deductions breakdown</h2><div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[
      { label: 'Total income tax', value: isLoading ? 'Loading…' : summary.totalTax ? `₹${summary.totalTax.toLocaleString()}` : 'Pending', color: 'text-error-600' },
      { label: 'Total PF contribution', value: isLoading ? 'Loading…' : 'Pending', color: 'text-brand-600' },
      { label: 'Total ESI contribution', value: isLoading ? 'Loading…' : 'Pending', color: 'text-warning' },
    ].map(item => <div key={item.label} className="rounded-xl border border-line p-4"><p className="text-sm font-medium text-muted">{item.label}</p><p className={`mt-2 text-xl font-semibold ${item.color}`}>{item.value}</p></div>)}</div>
      <div className="mt-5 rounded-xl border border-line bg-canvas p-4 text-sm text-muted">{isLoading ? 'Loading year-to-date payroll totals…' : error ? 'Unable to load YTD payroll data.' : summary.hasPayslips ? 'Year-to-date payroll totals are pulled from your payslip history. This view will update automatically as new payslips are posted.' : 'No payslip data is currently available for this year. This section will display your year-to-date payroll summary once payroll records exist.'}</div>
    </TailAdminCard>
  </div>;
}
